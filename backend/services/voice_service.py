import os
from uuid import uuid4

import edge_tts

from backend.utils.env import EDGE_TTS_VOICE

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), '..', 'output')

VOICE_BY_LANGUAGE = {
    'english': 'en-US-JennyNeural',
    'hindi': 'hi-IN-SwaraNeural',
    'hinglish': 'hi-IN-SwaraNeural',
    'spanish': 'es-ES-ElviraNeural',
    'french': 'fr-FR-DeniseNeural',
    'german': 'de-DE-KatjaNeural',
    'arabic': 'ar-SA-ZariyahNeural',
    'japanese': 'ja-JP-NanamiNeural',
    'korean': 'ko-KR-SunHiNeural',
}


def voice_for_language(language: str) -> str:
    normalized = (language or '').strip().lower()
    return VOICE_BY_LANGUAGE.get(normalized, EDGE_TTS_VOICE)


async def generate_voice_for_narration(payload: dict) -> str:
    narration = payload.get('narration', '')
    project_id = payload.get('project_id', str(uuid4()))
    language = payload.get('language', '')
    voice = payload.get('voice') or voice_for_language(language)
    output_file = os.path.join(OUTPUT_DIR, f'{project_id}-voice.mp3')
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    if not narration.strip():
        return ''

    try:
        communicate = edge_tts.Communicate(narration, voice)
        await communicate.save(output_file)
        return output_file
    except Exception:
        return ''
