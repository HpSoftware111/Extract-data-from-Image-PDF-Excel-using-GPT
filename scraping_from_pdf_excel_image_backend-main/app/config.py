from pydantic import BaseModel
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

class Settings(BaseModel):
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    GOOGLE_MAPS_API_KEY: str = os.getenv("GOOGLE_MAPS_API_KEY", "")
    MODEL: str = os.getenv("MODEL", "gpt-4o")
    
    # Supabase configuration (for backward compatibility with api.py)
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
    
    # CORS origins - cannot use "*" when allow_credentials=True
    # Split comma-separated string or use default list
    _origins_str = os.getenv("ALLOWED_ORIGINS", "http://localhost:3010,http://127.0.0.1:3010")
    ALLOWED_ORIGINS: list = [origin.strip() for origin in _origins_str.split(",")] if _origins_str else ["http://localhost:3010", "http://127.0.0.1:3010"]
    
    DATABASE_PATH: str = os.getenv("DATABASE_PATH", "data/documents.db")
    STORAGE_PATH: str = os.getenv("STORAGE_PATH", "data/storage")

settings = Settings()
