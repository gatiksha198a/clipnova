from urllib.parse import quote


async def generate_images_for_scenes(payload: dict) -> list[str]:
    scenes = payload.get('scenes', [])
    if not scenes:
        return []

    urls: list[str] = []
    for index, scene in enumerate(scenes, start=1):
        prompt = scene.get('visual_prompt') or scene.get('narration') or 'cinematic vertical scene'
        encoded_prompt = quote(prompt[:900])
        urls.append(
            'https://image.pollinations.ai/prompt/'
            f'{encoded_prompt}?width=720&height=1280&model=flux&nologo=true&seed={index * 9173}'
        )
    return urls
