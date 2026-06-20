import json
import os
from uuid import uuid4
from anyio import to_thread

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request
from pydantic import BaseModel, Field

from backend.services.image_service import generate_images_for_scenes
from backend.services.render_service import OUTPUT_DIR, render_video_from_assets
from backend.services.script_service import generate_script_for_prompt
from backend.services.subtitle_service import generate_subtitles_for_audio
from backend.services.voice_service import generate_voice_for_narration
from backend.utils.supabase_client import supabase_client

router = APIRouter()
LOCAL_LIBRARY = os.path.join(OUTPUT_DIR, 'videos.json')


def _load_local_videos() -> list[dict]:
    if not os.path.exists(LOCAL_LIBRARY):
        return []
    with open(LOCAL_LIBRARY, 'r', encoding='utf-8') as handle:
        return json.load(handle)


def _save_local_video(video: dict) -> None:
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    videos = [item for item in _load_local_videos() if item.get('id') != video.get('id')]
    videos.insert(0, video)
    with open(LOCAL_LIBRARY, 'w', encoding='utf-8') as handle:
        json.dump(videos, handle, indent=2)


def _public_video_url(request: Request, output_path: str) -> str:
    filename = os.path.basename(output_path)
    return str(request.base_url).rstrip('/') + f'/media/{filename}'


def get_supabase_client():
    if supabase_client is None:
        return None
    return supabase_client


def upload_file_to_storage(bucket_path: str, file_path: str) -> None:
    client = get_supabase_client()
    if client is None:
        return
    try:
        with open(file_path, 'rb') as file_data:
            client.storage.from_('reels').upload(bucket_path, file_data)
    except Exception:
        return


class ScriptRequest(BaseModel):
    topic: str = ''
    script_text: str = ''
    style: str = 'Ultra cinematic film look'
    mood: str = 'Dark Cinematic'
    signature_style: str = 'recurring gold projector light, premium movie trailer look'
    duration: int = Field(default=60, ge=10, le=180)
    language: str = 'English'


class ScriptResponse(BaseModel):
    title: str
    hook: str
    scenes: list[dict]


class GenerateVideoRequest(BaseModel):
    user_id: str = 'local-user'
    topic: str = ''
    script_text: str = ''
    style: str = 'Ultra cinematic film look'
    mood: str = 'Dark Cinematic'
    signature_style: str = 'recurring gold projector light, premium movie trailer look'
    duration: int = Field(default=60, ge=10, le=180)
    language: str = 'English'
    include_voice: bool = False


class RenderRequest(BaseModel):
    project_id: str
    script: dict
    images: list[str]
    audio_path: str = ''
    subtitles_path: str = ''
    duration: int


@router.post('/generate-script', response_model=ScriptResponse)
async def generate_script(payload: ScriptRequest):
    try:
        return await generate_script_for_prompt(payload.model_dump())
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.post('/generate-video')
async def generate_video(payload: GenerateVideoRequest, background_tasks: BackgroundTasks, request: Request):
    try:
        project_id = str(uuid4())
        script = await generate_script_for_prompt(payload.model_dump())
        images = await generate_images_for_scenes({'scenes': script['scenes']})
        narration = ' '.join(scene.get('narration', '') for scene in script['scenes']).strip()
        audio = ''
        if payload.include_voice:
            audio = await generate_voice_for_narration({'narration': narration, 'project_id': project_id, 'language': payload.language})
        subtitles = await generate_subtitles_for_audio({'audio_path': audio, 'project_id': project_id, 'text': narration})
        output_path = await to_thread.run_sync(render_video_from_assets, {
            'project_id': project_id,
            'script': script,
            'images': images,
            'audio_path': audio,
            'subtitles_path': subtitles,
            'duration': payload.duration,
        })
        video_url = _public_video_url(request, output_path)

        video_record = {
            'id': project_id,
            'user_id': payload.user_id,
            'title': script.get('title') or payload.topic or 'Generated video',
            'style': payload.style,
            'mood': payload.mood,
            'language': payload.language,
            'signature_style': payload.signature_style,
            'duration': payload.duration,
            'url': video_url,
            'output_path': output_path,
        }
        _save_local_video(video_record)
        supabase_fields = {'id', 'user_id', 'title', 'style', 'mood', 'language', 'signature_style', 'duration', 'url'}
        supabase_record = {key: value for key, value in video_record.items() if key in supabase_fields}

        client = get_supabase_client()
        if client is not None:
            background_tasks.add_task(upload_file_to_storage, f"{project_id}.mp4", output_path)
            try:
                client.table('videos').insert(supabase_record).execute()
            except Exception:
                pass

        return {
            'project_id': project_id,
            'script': script,
            'images': images,
            'audio_path': audio,
            'subtitles_path': subtitles,
            'output_path': output_path,
            'url': video_url,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.post('/generate-images')
async def generate_images(payload: dict):
    try:
        urls = await generate_images_for_scenes(payload)
        return {'images': urls}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.post('/generate-voice')
async def generate_voice(payload: dict):
    try:
        audio_path = await generate_voice_for_narration(payload)
        return {'audio_path': audio_path}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.post('/generate-subtitles')
async def generate_subtitles(payload: dict):
    try:
        subtitles_path = await generate_subtitles_for_audio(payload)
        return {'subtitles_path': subtitles_path}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.post('/render-video')
async def render_video(payload: RenderRequest, background_tasks: BackgroundTasks, request: Request):
    try:
        output_path = await to_thread.run_sync(render_video_from_assets, payload.model_dump())
        background_tasks.add_task(upload_file_to_storage, f"{payload.project_id}.mp4", output_path)
        return {'output_path': output_path, 'url': _public_video_url(request, output_path)}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get('/videos')
async def list_videos(user_id: str | None = None, video_id: str | None = None):
    try:
        local_items = _load_local_videos()
        if user_id:
            local_items = [item for item in local_items if item.get('user_id') == user_id]
        if video_id:
            local_items = [item for item in local_items if item.get('id') == video_id]

        client = get_supabase_client()
        if client is not None:
            try:
                query = client.table('videos').select('*')
                if user_id:
                    query = query.eq('user_id', user_id)
                if video_id:
                    query = query.eq('id', video_id)
                response = query.execute()
                remote_items = response.data or []
                seen = {item.get('id') for item in remote_items}
                return {'items': remote_items + [item for item in local_items if item.get('id') not in seen]}
            except Exception:
                pass

        return {'items': local_items}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.delete('/video/{video_id}')
async def delete_video(video_id: str):
    try:
        items = _load_local_videos()
        deleted = next((item for item in items if item.get('id') == video_id), None)
        items = [item for item in items if item.get('id') != video_id]
        with open(LOCAL_LIBRARY, 'w', encoding='utf-8') as handle:
            json.dump(items, handle, indent=2)
        if deleted and deleted.get('output_path') and os.path.exists(deleted['output_path']):
            os.remove(deleted['output_path'])

        client = get_supabase_client()
        if client is not None:
            try:
                client.table('videos').delete().eq('id', video_id).execute()
                client.storage.from_('reels').remove([f"{video_id}.mp4"])
            except Exception:
                pass
        return {'deleted': video_id}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
