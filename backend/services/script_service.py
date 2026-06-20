import json
import re

import httpx

from backend.utils.env import OPENROUTER_API_KEY


def _clean_json_response(text: str) -> dict:
    text = text.strip()
    if text.startswith('```'):
        text = re.sub(r'^```(?:json)?\s*', '', text)
        text = re.sub(r'\s*```$', '', text)
    return json.loads(text)


def script_text_to_scenes(
    script_text: str,
    style: str = 'cinematic',
    mood: str = 'dramatic',
    language: str = 'English',
    signature_style: str = 'premium movie trailer look',
) -> dict:
    lines = [line.strip() for line in script_text.splitlines() if line.strip()]
    chunks: list[str] = []

    current: list[str] = []
    for line in lines:
        is_scene_heading = re.match(r'^(scene|shot|part)\s*\d+', line, re.IGNORECASE)
        if is_scene_heading and current:
            chunks.append(' '.join(current).strip())
            current = []
            line = re.sub(r'^(scene|shot|part)\s*\d+\s*[:\-.)]?\s*', '', line, flags=re.IGNORECASE)
        current.append(line)
    if current:
        chunks.append(' '.join(current).strip())

    if len(chunks) <= 1:
        sentences = re.split(r'(?<=[.!?।])\s+', script_text.strip())
        chunks = []
        current_text = ''
        for sentence in sentences:
            if not sentence:
                continue
            if len(current_text.split()) >= 22:
                chunks.append(current_text.strip())
                current_text = sentence
            else:
                current_text = f'{current_text} {sentence}'.strip()
        if current_text:
            chunks.append(current_text.strip())

    chunks = chunks[:12] or ['A cinematic opening moment that introduces the story with atmosphere and emotion.']
    title_seed = chunks[0][:70].strip(' .!?।') or 'Generated Reel'

    scenes = []
    for index, chunk in enumerate(chunks, start=1):
        visual_hint = re.sub(r'["“”]', '', chunk)
        scenes.append({
            'scene': index,
            'narration': chunk,
            'visual_prompt': (
                f'{visual_hint}, {mood} mood, {style}, {signature_style}, '
                'consistent cinematic visual identity across every scene, vertical 9:16 frame, '
                'realistic lighting, detailed composition, no text, no watermark'
            ),
            'camera_motion': 'slow cinematic push in',
            'transition': 'soft crossfade',
        })

    return {
        'title': title_seed,
        'hook': chunks[0],
        'language': language,
        'signature_style': signature_style,
        'scenes': scenes,
    }


async def generate_script_for_prompt(payload: dict) -> dict:
    language = payload.get('language', 'English')
    signature_style = payload.get('signature_style', 'premium movie trailer look')
    script_text = (payload.get('script') or payload.get('script_text') or '').strip()
    if script_text:
        return script_text_to_scenes(
            script_text,
            style=payload.get('style', 'cinematic'),
            mood=payload.get('mood', 'dramatic'),
            language=language,
            signature_style=signature_style,
        )

    if not OPENROUTER_API_KEY:
        return script_text_to_scenes(
            payload.get('topic', 'A cinematic short story'),
            style=payload.get('style', 'cinematic'),
            mood=payload.get('mood', 'dramatic'),
            language=language,
            signature_style=signature_style,
        )

    prompt = (
        f"Create a cinematic short video script for a {payload['duration']}-second vertical reel. "
        f"Topic: {payload['topic']}. Mood: {payload['mood']}. Style: {payload['style']}. "
        f"Signature visual identity: {signature_style}. Language: {language}. "
        "Write all narration in that language. "
        "Return only valid JSON with title, hook, language, signature_style, and scenes array. "
        "Each scene must include narration, visual_prompt, camera_motion, transition. "
        "Make the reel feel distinctive with a recurring visual motif, strong hook, and non-generic scene composition."
    )
    headers = {
        'Authorization': f'Bearer {OPENROUTER_API_KEY}',
        'Content-Type': 'application/json',
    }
    body = {
        'model': 'openai/gpt-4o-mini',
        'messages': [{'role': 'user', 'content': prompt}],
        'temperature': 0.8,
        'max_tokens': 900,
    }
    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post('https://openrouter.ai/api/v1/chat/completions', headers=headers, json=body)
        response.raise_for_status()
        data = response.json()
        text = data['choices'][0]['message']['content']

    try:
        script = _clean_json_response(text)
        script['language'] = script.get('language') or language
        script['signature_style'] = script.get('signature_style') or signature_style
    except Exception:
        script = script_text_to_scenes(
            payload.get('topic', 'A cinematic short story'),
            style=payload.get('style', 'cinematic'),
            mood=payload.get('mood', 'dramatic'),
            language=language,
            signature_style=signature_style,
        )
        script['title'] = f"{payload.get('topic', 'Generated Reel')} - Cinematic Reel"
    return script
