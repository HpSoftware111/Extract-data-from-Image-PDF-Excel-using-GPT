# Address Extraction and Verification System - Project Guide

## 📋 Table of Contents

1. [Overview](#overview)
2. [Project Structure](#project-structure)
3. [Installation & Setup](#installation--setup)
4. [Configuration](#configuration)
5. [API Endpoints](#api-endpoints)
6. [Architecture](#architecture)
7. [File Processing Flow](#file-processing-flow)
8. [Database Schema](#database-schema)
9. [Performance Optimizations](#performance-optimizations)
10. [Troubleshooting](#troubleshooting)

---

## Overview

This is a FastAPI-based backend system for extracting addresses from PDF, Excel, CSV, and Image files, then verifying and standardizing them using Google Maps API and OpenAI GPT-4o.

### Key Features

- **Multi-format Support**: PDF, Excel (XLSX/XLS), CSV, and Images (JPG/PNG)
- **Address Extraction**: Uses OpenAI GPT-4o for intelligent address extraction
- **Address Verification**: Uses Google Maps API for address validation and standardization
- **Address Parsing**: Extracts and saves State, City, ZIP, County components
- **Progress Tracking**: Real-time progress updates via WebSocket/HTTP polling
- **SQLite Database**: Local database storage (migrated from Supabase)
- **Bulk Processing**: Optimized batch processing for performance
- **Match/Unmatch Classification**: Filters addresses based on provided criteria (State, County, City)

---

## Project Structure

```
scraping_from_pdf_excel_image_backend-main/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI app initialization and CORS setup
│   ├── config.py               # Configuration and environment variables
│   ├── constants.py            # Application constants (batch sizes, progress stages)
│   │
│   ├── models/
│   │   └── schemas.py          # Pydantic models for request/response validation
│   │
│   ├── routes/
│   │   ├── __init__.py
│   │   └── file_upload.py      # API endpoints (upload, progress, get data)
│   │
│   ├── services/
│   │   ├── file_processor.py   # Main file processing orchestrator
│   │   ├── pdf_processor.py    # PDF file processing
│   │   ├── image_processor.py  # Image file processing
│   │   ├── csv_processor.py    # CSV file processing
│   │   ├── excel_processor.py  # Excel file processing
│   │   ├── gpt_service.py      # OpenAI GPT-4o integration
│   │   └── address_service.py  # Google Maps address verification
│   │
│   └── utils/
│       ├── csv_helper.py       # CSV creation and database operations
│       ├── database.py         # SQLite database helper (Supabase-compatible API)
│       ├── progress.py         # Progress tracking store
│       ├── helpers.py          # Helper functions
│       └── address_standardization.py  # Address parsing and standardization
│
├── data/                       # Database and storage (created at runtime)
│   ├── documents.db            # SQLite database
│   └── storage/                # CSV file storage
│
├── requirements.txt            # Python dependencies
├── .env                        # Environment variables (create this)
└── PROJECT_GUIDE.md           # This file
```

---

## Installation & Setup

### Prerequisites

- Python 3.8+
- pip
- Virtual environment (recommended)

### Step 1: Create Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

### Step 2: Install Dependencies

```bash
pip install -r requirements.txt
```

**Note for Windows users with pdf2image:**
You may need to install Poppler:
- Download from: https://github.com/oschwartz10612/poppler-windows/releases
- Extract and add to PATH, or set environment variable `POPPLER_PATH`

### Step 3: Create Environment File

Create a `.env` file in the project root. You can copy `.env.example` as a template:

```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

Then edit `.env` and add your actual API keys:

```env
# OpenAI API Configuration
OPENAI_API_KEY=your_openai_api_key_here
MODEL=gpt-4o

# Google Maps API Configuration
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# Supabase Configuration (optional - for backward compatibility with api.py)
# Note: The project now uses SQLite by default, but these are kept for api.py compatibility
SUPABASE_URL=your_supabase_url_here
SUPABASE_KEY=your_supabase_key_here

# CORS Configuration (comma-separated)
ALLOWED_ORIGINS=http://localhost:3010,http://127.0.0.1:3010

# Database and Storage Paths (optional, defaults shown)
DATABASE_PATH=data/documents.db
STORAGE_PATH=data/storage
```

**Important:** Never commit your `.env` file to version control. It contains sensitive API keys.

### Step 4: Create Data Directories

```bash
# Windows
mkdir data
mkdir data\storage

# Linux/Mac
mkdir -p data/storage
```

### Step 5: Run the Server

```bash
# Development mode (with auto-reload)
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Production mode
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

API documentation: `http://localhost:8000/docs`

---

## Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `OPENAI_API_KEY` | OpenAI API key for GPT-4o | Yes | - |
| `GOOGLE_MAPS_API_KEY` | Google Maps API key | Yes | - |
| `MODEL` | OpenAI model to use | No | `gpt-4o` |
| `ALLOWED_ORIGINS` | CORS allowed origins (comma-separated) | No | `http://localhost:3010,http://127.0.0.1:3010` |
| `DATABASE_PATH` | SQLite database file path | No | `data/documents.db` |
| `STORAGE_PATH` | CSV storage directory path | No | `data/storage` |

### Constants (app/constants.py)

| Constant | Value | Description |
|----------|-------|-------------|
| `BATCH_SIZE` | 8 | Number of PDF pages to process in one batch |
| `VERIFY_BATCH_SIZE` | 20 | Number of addresses to verify in parallel |
| `MAX_ROWS` | 500 | Maximum rows to process from Excel files |
| `DB_BATCH_SIZE` | 100 | Number of database inserts per batch |

---

## API Endpoints

### 1. Upload File

**Endpoint:** `POST /api/upload/file/`

**Description:** Upload a file (PDF, Excel, CSV, or Image) for address extraction and verification.

**Request:**
- Content-Type: `multipart/form-data`
- Fields:
  - `file`: File (required)
  - `state`: String (optional)
  - `county`: String (optional)
  - `city`: String (optional)
  - `stateShort`: String (optional, state abbreviation)

**Response:**
```json
{
  "request_id": "uuid-string",
  "message": "File uploaded successfully"
}
```

**Example (curl):**
```bash
curl -X POST "http://localhost:8000/api/upload/file/" \
  -F "file=@example.pdf" \
  -F "state=California" \
  -F "county=Los Angeles" \
  -F "city=Los Angeles" \
  -F "stateShort=CA"
```

### 2. Get Progress

**Endpoint:** `GET /api/progress/{request_id}`

**Description:** Get the processing progress for a request.

**Response:**
```json
{
  "progress": 75,
  "status": "processing"
}
```

**Progress Stages:**
- 0-3%: Initialization
- 3-7%: File Reading
- 7-15%: Text/Data Extraction
- 15-40%: GPT Processing (Address Extraction)
- 40-80%: Address Verification
- 80-85%: CSV Generation
- 85-90%: CSV Upload
- 90-100%: Complete

### 3. Get Processed Data

**Endpoint:** `GET /api/get_processed_data/{request_id}`

**Description:** Retrieve the processed address data.

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "requested_address": "123 Main St",
      "formatted_address": "123 Main St, Los Angeles, CA 90001, USA",
      "street_address": "123 Main St",
      "state": "CA",
      "city": "Los Angeles",
      "zip": "90001",
      "county": "Los Angeles County",
      "status": "true",
      "filename": "example.pdf",
      "request_id": "uuid-string"
    }
  ]
}
```

### 4. Update Address

**Endpoint:** `PUT /api/update-address/{id}/{stateShort}/{county}/{city}`

**Description:** Re-verify and update a specific address.

**Parameters:**
- `id`: Address record ID
- `stateShort`: State abbreviation
- `county`: County name
- `city`: City name

**Response:**
```json
{
  "message": "Address updated successfully"
}
```

---

## Architecture

### Technology Stack

- **Framework**: FastAPI
- **Database**: SQLite (with Supabase-compatible API wrapper)
- **AI**: OpenAI GPT-4o
- **Maps**: Google Maps API (Places Autocomplete, Geocoding)
- **File Processing**: PyPDF2, pandas, Pillow, pdf2image
- **Address Parsing**: usaddress library

### Processing Flow

1. **File Upload** → Background task starts
2. **File Reading** → Extract text/data based on file type
3. **GPT Extraction** → Extract addresses using GPT-4o
4. **Address Verification** → Verify addresses using Google Maps API
5. **Address Parsing** → Extract State, City, ZIP, County components
6. **CSV Generation** → Create CSV files (correct.csv, error.csv)
7. **Database Storage** → Store results in SQLite
8. **Progress Updates** → Real-time progress tracking

### Concurrency

- **Parallel GPT Processing**: Up to 3 batches for PDFs
- **Parallel Address Verification**: 20 addresses per batch
- **Thread Pool Executor**: For synchronous Google Maps API calls
- **Async/Await**: For I/O-bound operations

---

## File Processing Flow

### PDF Files

1. Extract text from pages using PyPDF2
2. Batch pages (8 pages per batch)
3. Process batches in parallel (up to 3 at a time)
4. Extract addresses using GPT-4o
5. Verify addresses
6. Return: `{"page_0": {"addresses": [...], "verified_addresses": [...]}}`

### Excel Files

1. Convert to CSV in memory (for performance)
2. Read CSV data
3. Extract addresses using GPT-4o
4. Verify addresses
5. Return: `{"page_0": {"addresses": [...], "verified_addresses": [...]}}`

### CSV Files

1. Read CSV using pandas
2. Extract addresses using GPT-4o
3. Verify addresses
4. Return: `{"extracted_addresses": [...], "verified_addresses": [...]}`

### Image Files

1. Open image using Pillow
2. Extract addresses using GPT-4o Vision API
3. Verify addresses
4. Return: `{"page_0": {"addresses": [...], "verified_addresses": [...]}}`

---

## Database Schema

### documents Table

```sql
CREATE TABLE documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    requested_address TEXT,
    formatted_address TEXT,
    street_address TEXT,
    state TEXT,
    city TEXT,
    zip TEXT,
    county TEXT,
    status TEXT,  -- 'true' or 'false' (string, not boolean)
    filename TEXT,
    request_id TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    modified INTEGER DEFAULT 0
);
```

**Indexes:**
- `request_id` (for fast lookups by request)
- `requested_address` + `request_id` (for duplicate checking)

---

## Performance Optimizations

### Implemented Optimizations

1. **Parallel Processing**
   - GPT API calls: Up to 3 batches in parallel
   - Address verification: 20 addresses per batch using ThreadPoolExecutor
   - Database operations: Bulk inserts (100 rows per batch)

2. **Database Optimization**
   - Single bulk query for existing records (instead of per-row queries)
   - Bulk inserts using `executemany`
   - Reduced progress update frequency

3. **Memory Optimization**
   - In-memory CSV processing (StringIO)
   - Batch processing to avoid loading entire files
   - Excel converted to CSV in memory before processing

4. **API Optimization**
   - Background tasks for file processing
   - Async/await for I/O operations
   - Thread pool for blocking operations (Google Maps API)

---

## Troubleshooting

### Common Issues

#### 1. "Module not found" errors

**Solution:** Make sure all dependencies are installed:
```bash
pip install -r requirements.txt
```

#### 2. pdf2image errors (Windows)

**Error:** `poppler` not found

**Solution:** Install Poppler and add to PATH, or set `POPPLER_PATH` environment variable.

#### 3. Empty results after processing

**Possible Causes:**
- Addresses not found in file
- GPT extraction failed
- Google Maps API errors

**Solution:** Check backend logs for error messages. Verify API keys are correct.

#### 4. CORS errors in frontend

**Error:** CORS policy blocked

**Solution:** 
- Check `ALLOWED_ORIGINS` in `.env` file
- Ensure frontend URL is in the allowed origins list
- Restart backend server after changing `.env`

#### 5. Database locked errors

**Solution:** 
- Check if multiple processes are accessing the database
- Ensure database path is correct
- Check file permissions

#### 6. State, City, ZIP, County are empty

**Solution:**
- This was fixed in recent updates
- Ensure you're using the latest code
- Verify Google Maps API is working correctly

#### 7. PDF/Image files show no results

**Solution:**
- This was fixed by using `isArray=True` for nested data structures
- Ensure you're using the latest code
- Check backend logs for processing errors

---

## Development Notes

### Running in Development Mode

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Testing Endpoints

Use the interactive API docs at `http://localhost:8000/docs`

Or use curl:

```bash
# Upload file
curl -X POST "http://localhost:8000/api/upload/file/" \
  -F "file=@test.pdf" \
  -F "state=California" \
  -F "stateShort=CA"

# Check progress
curl "http://localhost:8000/api/progress/{request_id}"

# Get results
curl "http://localhost:8000/api/get_processed_data/{request_id}"
```

### Code Style

- Follow PEP 8
- Use type hints where possible
- Document functions with docstrings
- Use async/await for I/O operations

---

## License

[Your License Here]

---

## Support

For issues or questions, please check:
1. This guide
2. Backend logs
3. API documentation at `/docs`

---

**Last Updated:** [Current Date]
**Version:** 1.0.0
