from supabase import create_client
from .env import SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

supabase_client = None
if SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY:
    supabase_client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
