import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const googleAuthEnabled = process.env.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH === 'true';

const placeholderUrlPatterns = [/your-supabase-url\.supabase\.co/i, /^https?:\/\/your-supabase-url\.supabase\.co\/?$/i];
const placeholderKeyPatterns = [/your-supabase-anon-key/i, /your-supabase-service-role-key/i, /your-[a-z0-9-]+-key/i];

const isPlaceholderValue = (value: string, patterns: RegExp[]) =>
  !value || patterns.some((pattern) => pattern.test(value));

export const supabase = !isPlaceholderValue(supabaseUrl, placeholderUrlPatterns) &&
  !isPlaceholderValue(supabaseAnonKey, placeholderKeyPatterns)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export function getSupabaseConfigError() {
  if (!supabaseUrl || !supabaseAnonKey) {
    return 'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in frontend/.env.local.';
  }

  if (isPlaceholderValue(supabaseUrl, placeholderUrlPatterns) || isPlaceholderValue(supabaseAnonKey, placeholderKeyPatterns)) {
    return 'Supabase env values are still placeholders. Replace NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in frontend/.env.local with your real Supabase project values.';
  }

  return null;
}
