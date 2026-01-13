from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from app.routes import file_upload
from app.config import settings
from pathlib import Path
import os

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(file_upload.router, prefix="/api")

# Storage route for serving files
STORAGE_DIR = Path("data/storage/documents")

@app.get("/storage/documents/{filename}")
async def get_storage_file(filename: str):
    """Serve files from local storage."""
    file_path = STORAGE_DIR / filename
    if file_path.exists():
        return FileResponse(
            path=str(file_path),
            filename=filename,
            media_type="text/csv"
        )
    from fastapi import HTTPException
    raise HTTPException(status_code=404, detail="File not found")
