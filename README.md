# ReelForge AI / Clipnova

ReelForge AI is a full-stack cinematic short video generator built with Next.js, FastAPI, Supabase, FFmpeg, MoviePy, and AI services.

## Features
- Supabase Auth with Google and Email
- AI script generation via OpenRouter
- Cinematic visuals with Pollinations AI
- Stock footage fetcher using Pexels
- Voiceover generation with Edge-TTS
- Subtitle generation using Whisper
- Fast vertical 720x1280 video rendering with animated image motion via MoviePy + FFmpeg
- User dashboard with history, download, and delete actions

## Architecture
- `frontend/`: Next.js 14 app with Tailwind, Framer Motion, and Supabase client
- `backend/`: FastAPI services for AI generation, rendering, and media orchestration

## Setup
1. Install frontend dependencies:
   ```powershell
   cd frontend
   npm install
   ```
2. Install backend dependencies:
   ```powershell
   cd backend
   python -m pip install -r requirements.txt
   ```
3. Copy `.env.example` to `.env` and configure your keys.
4. Run Supabase locally or connect to your Supabase project.
5. Start the backend:
   ```powershell
   cd backend
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```
6. Start the frontend:
   ```powershell
   cd frontend
   npm run dev
   ```

## Environment Variables
See `.env.example` for required variables.

## Supabase User Tracking
Enable Email auth in Supabase Authentication. If signup shows `Database error saving new user`, open the Supabase SQL Editor and run this setup. It creates a safe profile table/trigger and the video history table.

```sql
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz default now()
);

alter table profiles enable row level security;

drop policy if exists "Users can read own profile" on profiles;
create policy "Users can read own profile"
on profiles for select
using (auth.uid() = id);

drop function if exists public.handle_new_user() cascade;
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists videos (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  style text,
  mood text,
  language text,
  signature_style text,
  duration integer,
  url text,
  created_at timestamptz default now()
);

alter table videos add column if not exists language text;
alter table videos add column if not exists signature_style text;

alter table videos enable row level security;

drop policy if exists "Users can read own videos" on videos;
create policy "Users can read own videos"
on videos for select
using (auth.uid() = user_id);
```

Generated videos are also saved locally in `backend/output/videos.json`, so local testing still works if Supabase storage or the table is not ready.

## Deployment
- Frontend: Vercel
- Backend: Render
