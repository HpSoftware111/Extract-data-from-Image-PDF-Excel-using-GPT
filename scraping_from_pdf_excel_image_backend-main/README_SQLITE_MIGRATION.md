# SQLite Migration Complete

This project has been successfully migrated from Supabase to SQLite.

## Changes Made

### 1. Database Layer
- **Created**: `app/utils/database.py` - Complete SQLite database helper
- **Replaced**: Supabase client with SQLite connection
- **Features**:
  - Query builder compatible with Supabase API
  - Automatic database initialization
  - JSON field handling for `batch_data_response`
  - Boolean to INTEGER conversion for `status` field

### 2. Storage Layer
- **Replaced**: Supabase Storage with local file system
- **Location**: `data/storage/documents/`
- **API Route**: `/storage/documents/{filename}` for file serving

### 3. Configuration
- **Removed**: `SUPABASE_URL` and `SUPABASE_KEY` from config
- **Added**: `DATABASE_PATH` and `STORAGE_PATH` (optional, defaults provided)

### 4. Dependencies
- **Removed**: `supabase`, `gotrue`, `postgrest`, `realtime`, `storage3`, `supafunc`
- **Added**: `geopy` (was missing)
- **Note**: SQLite is built into Python, no additional package needed

### 5. Files Updated
- `app/utils/database.py` - New SQLite database helper
- `app/utils/helpers.py` - Updated to use SQLite
- `app/utils/csv_helper.py` - Updated to use local storage
- `app/config.py` - Removed Supabase settings
- `app/main.py` - Added storage file serving route
- `requirements.txt` - Removed Supabase dependencies

## Database Schema

The SQLite database is automatically initialized with:

```sql
CREATE TABLE documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id TEXT NOT NULL,
    requested_address TEXT,
    formatted_address TEXT,
    street_address TEXT,
    state TEXT,
    city TEXT,
    zip TEXT,
    county TEXT,
    status INTEGER DEFAULT 1,  -- 0 = false, 1 = true
    filename TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    modified INTEGER DEFAULT 0,
    batch_data_response TEXT  -- JSON stored as TEXT
)
```

## Storage

- **Database**: `data/documents.db`
- **Storage**: `data/storage/documents/`
- **CSV Files**: Stored locally in storage directory

## API Compatibility

The migration maintains API compatibility:
- `supabase.table('documents')` → Works the same
- `supabase.from_('documents')` → Works the same
- `supabase.storage.from_("documents")` → Works the same

## Environment Variables

Update your `.env` file:

```env
# Remove these:
# SUPABASE_URL=...
# SUPABASE_KEY=...

# Keep these:
OPENAI_API_KEY=your_key_here
GOOGLE_MAPS_API_KEY=your_key_here
MODEL=gpt-4o

# Optional (defaults provided):
# DATABASE_PATH=data/documents.db
# STORAGE_PATH=data/storage
```

## Running the Application

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. The database will be automatically created on first run

3. Start the server:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

## File Serving

Files stored in `data/storage/documents/` can be accessed via:
- URL: `http://localhost:8000/storage/documents/{filename}`

## Notes

- Status field: Stored as INTEGER (0/1) in SQLite, automatically converted to/from boolean
- JSON fields: `batch_data_response` is stored as TEXT and automatically parsed when reading
- Database file: Created automatically in `data/documents.db`
- All Supabase queries are now executed against SQLite with the same API
