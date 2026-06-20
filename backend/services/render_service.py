import os
import textwrap
from concurrent.futures import ThreadPoolExecutor, as_completed

import httpx
from PIL import Image, ImageDraw, ImageFont
from moviepy import vfx
from moviepy.audio.io.AudioFileClip import AudioFileClip
from moviepy.video.VideoClip import ImageClip, TextClip
from moviepy.video.compositing.CompositeVideoClip import CompositeVideoClip, concatenate_videoclips

OUTPUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'output'))
TRANSITION_DURATION = 0.45
VIDEO_SIZE = (720, 1280)
FPS = 20
FONT_PATH = r'C:\Windows\Fonts\arial.ttf'
BOLD_FONT_PATH = r'C:\Windows\Fonts\arialbd.ttf'


def _font(size: int, bold: bool = False):
    path = BOLD_FONT_PATH if bold and os.path.exists(BOLD_FONT_PATH) else FONT_PATH
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()


def _safe_text(text: str, fallback: str = 'Generated with Clipnova') -> str:
    return (text or fallback).strip() or fallback


def create_scene_card(scene: dict, index: int, title: str = '') -> str:
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    filename = os.path.join(OUTPUT_DIR, f"scene-card-{abs(hash(str(scene)))}-{index}.jpg")
    if os.path.exists(filename):
        return filename

    narration = _safe_text(scene.get('narration') or title)
    prompt = _safe_text(scene.get('visual_prompt') or narration)
    colors = [
        ((9, 9, 14), (109, 18, 42), (245, 188, 66)),
        ((6, 18, 24), (17, 93, 111), (250, 204, 21)),
        ((15, 10, 25), (77, 38, 140), (225, 29, 72)),
        ((12, 15, 18), (95, 54, 26), (245, 158, 11)),
    ]
    top, mid, accent = colors[index % len(colors)]
    width, height = VIDEO_SIZE
    image = Image.new('RGB', VIDEO_SIZE, top)
    pixels = image.load()
    for y in range(height):
        ratio = y / max(1, height - 1)
        for x in range(width):
            beam = max(0, 1 - abs((x / width) - (0.25 + ratio * 0.45)) * 3)
            r = int(top[0] * (1 - ratio) + mid[0] * ratio + accent[0] * beam * 0.18)
            g = int(top[1] * (1 - ratio) + mid[1] * ratio + accent[1] * beam * 0.18)
            b = int(top[2] * (1 - ratio) + mid[2] * ratio + accent[2] * beam * 0.18)
            pixels[x, y] = (min(255, r), min(255, g), min(255, b))

    draw = ImageDraw.Draw(image, 'RGBA')
    for offset in range(-height, width, 90):
        draw.line((offset, height, offset + height, 0), fill=(255, 255, 255, 14), width=2)

    draw.rounded_rectangle((56, 82, width - 56, height - 92), radius=34, outline=(250, 204, 21, 70), width=3)
    draw.text((76, 112), f'SCENE {index + 1:02d}', fill=(250, 204, 21, 230), font=_font(32, bold=True))

    wrapped_prompt = textwrap.wrap(prompt, width=30)[:5]
    y = 250
    for line in wrapped_prompt:
        draw.text((76, y), line, fill=(255, 255, 255, 235), font=_font(45, bold=True))
        y += 58

    wrapped_narration = textwrap.wrap(narration, width=36)[:4]
    y = 830
    draw.rounded_rectangle((56, y - 28, width - 56, y + 210), radius=26, fill=(0, 0, 0, 112))
    for line in wrapped_narration:
        draw.text((82, y), line, fill=(241, 245, 249, 235), font=_font(30))
        y += 42

    image.save(filename, quality=92)
    return filename


def download_image(url: str, index: int, scene: dict, title: str) -> str:
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    if not url:
        return create_scene_card(scene, index, title)

    filename = os.path.join(OUTPUT_DIR, f"image-{abs(hash(url))}-{index}.jpg")
    if os.path.exists(filename):
        return filename

    try:
        with httpx.Client(timeout=7, follow_redirects=True) as client:
            response = client.get(url)
            response.raise_for_status()
            content_type = response.headers.get('content-type', '')
            if 'image' not in content_type:
                raise ValueError('AI image response was not an image')
            with open(filename, 'wb') as fh:
                fh.write(response.content)
        return filename
    except Exception:
        return create_scene_card(scene, index, title)


def _download_images(images: list[str], scenes: list[dict], title: str) -> list[str]:
    paths = [''] * max(len(images), len(scenes), 1)
    with ThreadPoolExecutor(max_workers=min(4, len(paths))) as executor:
        futures = {}
        for index in range(len(paths)):
            scene = scenes[index] if index < len(scenes) else {}
            url = images[index] if index < len(images) else ''
            futures[executor.submit(download_image, url, index, scene, title)] = index
        for future in as_completed(futures):
            paths[futures[future]] = future.result()
    return paths


def _fit_vertical(clip, scene_duration: float, index: int):
    clip = clip.resized(height=int(VIDEO_SIZE[1] * 1.1))
    if clip.w < VIDEO_SIZE[0]:
        clip = clip.resized(width=int(VIDEO_SIZE[0] * 1.1))

    overflow_x = max(0, clip.w - VIDEO_SIZE[0])
    overflow_y = max(0, clip.h - VIDEO_SIZE[1])

    def position(t):
        progress = min(1, max(0, t / max(scene_duration, 0.1)))
        if index % 2 == 0:
            x = -overflow_x * progress
        else:
            x = -overflow_x * (1 - progress)
        y = -overflow_y / 2
        return (x, y)

    return clip.with_position(position)


def _caption(text: str, duration: float):
    wrapped = '\n'.join(textwrap.wrap(_safe_text(text), width=24, max_lines=3, placeholder='...'))
    return (
        TextClip(
            font=FONT_PATH if os.path.exists(FONT_PATH) else 'Arial',
            text=wrapped,
            font_size=40,
            size=(640, None),
            color='white',
            stroke_color='black',
            stroke_width=3,
            method='caption',
            text_align='center',
            duration=duration,
        )
        .with_position(('center', 1000))
    )


def render_video_from_assets(payload: dict) -> str:
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    video_path = os.path.join(OUTPUT_DIR, f"{payload['project_id']}.mp4")

    images = payload.get('images', [])
    script = payload.get('script', {})
    all_scenes = script.get('scenes', [])
    duration = int(payload.get('duration') or 24)
    audio_path = payload.get('audio_path')
    title = script.get('title', 'Clipnova')

    max_scenes = min(5, max(1, duration // 3))
    scenes = all_scenes[:max_scenes] if all_scenes else [{'narration': title, 'visual_prompt': title}]
    images = images[:len(scenes)]
    scene_count = max(1, len(scenes))
    scene_duration = max(2.2, duration / scene_count)
    image_paths = _download_images(images, scenes, title)

    clips = []
    for index, source_path in enumerate(image_paths[:scene_count]):
        scene = scenes[index] if index < len(scenes) else {}
        narration = scene.get('narration') or script.get('hook') or title
        visual = ImageClip(source_path).with_duration(scene_duration)
        visual = _fit_vertical(visual, scene_duration, index)
        visual = visual.with_effects([vfx.FadeIn(0.22), vfx.FadeOut(0.22)])

        caption = _caption(narration, scene_duration)
        clip = CompositeVideoClip([visual, caption], size=VIDEO_SIZE).with_duration(scene_duration)
        if index and TRANSITION_DURATION < scene_duration:
            clip = clip.with_effects([vfx.CrossFadeIn(TRANSITION_DURATION)])
        clips.append(clip)

    story = concatenate_videoclips(clips, method='compose', padding=-TRANSITION_DURATION)
    story = story.with_fps(FPS).with_duration(min(duration, story.duration))

    if audio_path and os.path.exists(audio_path):
        audio_clip = AudioFileClip(audio_path)
        final_duration = min(story.duration, max(0.1, audio_clip.duration - 0.08))
        story = story.with_duration(final_duration).with_audio(audio_clip.with_subclip(0, final_duration))

    watermark = (
        TextClip(
            font=FONT_PATH if os.path.exists(FONT_PATH) else 'Arial',
            text='Clipnova',
            font_size=28,
            color='white',
            stroke_color='black',
            stroke_width=2,
            duration=story.duration,
        )
        .with_opacity(0.75)
        .with_position((36, 1218))
    )

    composite = CompositeVideoClip([story, watermark], size=VIDEO_SIZE).with_duration(story.duration)
    composite.write_videofile(video_path, fps=FPS, audio_codec='aac', preset='ultrafast', threads=4, logger=None)

    composite.close()
    story.close()
    return video_path
