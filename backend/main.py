import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.routes.video_routes import router as video_router
from backend.services.render_service import OUTPUT_DIR

app = FastAPI(title='ReelForge AI Backend')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.mount('/media', StaticFiles(directory=OUTPUT_DIR), name='media')
app.include_router(video_router, prefix='')

@app.get('/')
def root():
    return {'status': 'ReelForge AI backend is live'}

if __name__ == '__main__':
    uvicorn.run('main:app', host='0.0.0.0', port=8000, reload=True)
