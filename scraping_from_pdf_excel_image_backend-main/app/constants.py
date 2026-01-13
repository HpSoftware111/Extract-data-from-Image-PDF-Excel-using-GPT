# File processing constants
BATCH_SIZE = 8  # Number of pages to process in one batch (increased for better performance)
VERIFY_BATCH_SIZE = 20  # Number of addresses to verify in parallel (increased for better performance)
MAX_ROWS = 500  # Maximum number of rows to process from Excel files
MODEL = "gpt-4o"
DB_BATCH_SIZE = 100  # Number of database inserts per batch

# Progress tracking stages (in percentages)
PROGRESS_STAGES = {
    'INIT': 3,
    'FILE_READ': 7,
    'EXTRACTION': 15,
    'GPT_PROCESSING': 40,
    'VERIFICATION': 80,
    'CSV_GENERATION': 85,
    'CSV_UPLOAD': 90,
    'COMPLETE': 100
}

# Supported file types and their MIME types
SUPPORTED_EXTENSIONS = {
    'pdf': 'application/pdf',
    'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'xls': 'application/vnd.ms-excel',
    'csv': 'text/csv',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png'
} 