from dotenv import load_dotenv
import os

load_dotenv()

SUPABASE_URL = os.getenv('SUPABASE_URL', '')
SUPABASE_SERVICE_ROLE_KEY = os.getenv('SUPABASE_SERVICE_ROLE_KEY', '')
OPENROUTER_API_KEY = os.getenv('OPENROUTER_API_KEY', '')
POLLINATIONS_API_KEY = os.getenv('POLLINATIONS_API_KEY', '')
PEXELS_API_KEY = os.getenv('PEXELS_API_KEY', '')
EDGE_TTS_VOICE = os.getenv('EDGE_TTS_VOICE', 'en-US-JennyNeural')
WHISPER_MODEL = os.getenv('WHISPER_MODEL', 'small')
