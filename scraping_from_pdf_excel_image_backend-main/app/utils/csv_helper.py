from typing import Dict, Any
from io import StringIO
import csv
import os
from app.utils.progress import update_progress
from app.constants import PROGRESS_STAGES, DB_BATCH_SIZE
from app.utils.helpers import supabase, storage
from app.utils.database import get_db
import json

def create_csv(dict_data: Dict[str, Any], isArray: bool = True) -> StringIO:
    """
    Create a CSV file from the processed data (synchronous function)
    Args:
        dict_data: Dictionary containing address data
        isArray: Boolean indicating if data is in array format
    Returns:
        StringIO object containing CSV data
    """
    csv_file = StringIO()
    csv_writer = csv.writer(csv_file)
    
    # Write headers matching the existing format
    headers = [
        "Requested Address",
        "Full Address",
        "Address",
        "State",
        "City",
        "Zip",
        "County"
    ]
    csv_writer.writerow(headers)
    
    try:
        # Handle data based on format
        pages = dict_data.values() if isArray else [dict_data]
        for page in pages:
            verified_addresses = page.get('verified_addresses', [])
            for addr in verified_addresses:
                csv_writer.writerow([
                    addr.get('requested_address', ''),
                    addr.get('formatted_address', ''),
                    addr.get('street', ''),
                    addr.get('stateFound', ''),
                    addr.get('cityFound', ''),
                    addr.get('postal_code', ''),
                    addr.get('county', '')
                ])
    
    except Exception as e:
        print(f"Error creating CSV: {e}")
        raise
    
    csv_file.seek(0)
    return csv_file

def transform_csv(csv_file: StringIO, filename: str, request_id_str: str, state: str, county: str, city: str):
    """Optimized CSV transformation with bulk database operations."""
    csv_file.seek(0)
    csv_reader = csv.reader(csv_file)
    header = next(csv_reader)
    print("INSIDE TRANSFORM CSV (OPTIMIZED)")
    
    # Create in-memory CSV files for correct and error rows
    correct_csv = StringIO()
    error_csv = StringIO()
    correct_writer = csv.writer(correct_csv)
    error_writer = csv.writer(error_csv)

    # Write headers to both CSVs
    correct_writer.writerow(header)
    error_writer.writerow(header)

    filter_criteria_provided = state or county or city
    
    # Read all rows first (optimization: single pass through file)
    all_rows = list(csv_reader)
    total_rows = len(all_rows)
    print(f"Processing {total_rows} rows")
    
    if total_rows == 0:
        update_progress(request_id_str, PROGRESS_STAGES['COMPLETE'])
        upload_csv_to_storage(correct_csv, f"{request_id_str}_correct.csv")
        upload_csv_to_storage(error_csv, f"{request_id_str}_error.csv")
        return
    
    # OPTIMIZATION: Query existing records ONCE (bulk query instead of per-row)
    existing_addresses = set()
    try:
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute(
                "SELECT requested_address FROM documents WHERE request_id = ?",
                (request_id_str,)
            )
            existing_addresses = {row[0] for row in cursor.fetchall() if row[0]}
        print(f"Found {len(existing_addresses)} existing addresses (bulk query)")
    except Exception as e:
        print(f"Error querying existing addresses: {e}")
    
    # Process rows and collect inserts
    rows_to_insert = []
    row_count = 0
    
    for row in all_rows:
        if len(row) != 7:
            continue
            
        requested_address, full_address, address, stateCsv, cityCsv, zip_code, countyCsv = row
        status = True
        
        if filter_criteria_provided:
            if state and state.strip().lower() != stateCsv.strip().lower():
                status = False
            if county and county.strip().lower() != countyCsv.strip().lower():
                status = False
            if city and city.strip().lower() != cityCsv.strip().lower():
                status = False

        # Write row to the appropriate CSV based on the status
        if status:
            correct_writer.writerow(row)
        else:
            error_writer.writerow(row)
        
        # Only add to insert list if not already exists (duplicate check)
        if requested_address and requested_address not in existing_addresses:
            rows_to_insert.append({
                "requested_address": requested_address,
                "formatted_address": full_address,
                "street_address": address,
                "state": stateCsv,
                "city": cityCsv,
                "zip": zip_code,
                "county": countyCsv,
                "status": 1 if status else 0,  # Convert to INTEGER
                "filename": filename,
                "request_id": request_id_str
            })
            existing_addresses.add(requested_address)  # Mark as existing to avoid duplicates
        
        row_count += 1
        # Update progress every 50 rows (less frequent updates)
        if row_count % 50 == 0:
            progress = PROGRESS_STAGES['CSV_GENERATION'] + (
                (row_count / total_rows) * 
                (PROGRESS_STAGES['COMPLETE'] - PROGRESS_STAGES['CSV_GENERATION'])
            )
            update_progress(request_id_str, round(progress, 1))
    
    # OPTIMIZATION: Bulk insert all rows at once instead of one-by-one
    if rows_to_insert:
        print(f"Bulk inserting {len(rows_to_insert)} rows (OPTIMIZED)")
        try:
            with get_db() as conn:
                cursor = conn.cursor()
                # Use executemany for true bulk insert
                columns = ["requested_address", "formatted_address", "street_address", "state", "city", "zip", "county", "status", "filename", "request_id"]
                placeholders = ", ".join(["?" for _ in columns])
                query = f"INSERT INTO documents ({', '.join(columns)}) VALUES ({placeholders})"
                
                values_list = [
                    [
                        row.get("requested_address", ""),
                        row.get("formatted_address", ""),
                        row.get("street_address", ""),
                        row.get("state", ""),
                        row.get("city", ""),
                        row.get("zip", ""),
                        row.get("county", ""),
                        row.get("status", 0),
                        row.get("filename", ""),
                        row.get("request_id", "")
                    ]
                    for row in rows_to_insert
                ]
                
                cursor.executemany(query, values_list)
                conn.commit()
            print(f"Successfully bulk inserted {len(rows_to_insert)} rows")
        except Exception as e:
            print(f"Error bulk inserting: {e}")
            # Fallback: Use existing supabase insert method
            for row_data in rows_to_insert[:10]:  # Limit fallback to first 10 to avoid spam
                try:
                    supabase.table('documents').insert(row_data).execute()
                except Exception as insert_error:
                    print(f"Error inserting row: {insert_error}")

    update_progress(request_id_str, PROGRESS_STAGES['COMPLETE'])

    # Upload CSV files to local storage
    upload_csv_to_storage(correct_csv, f"{request_id_str}_correct.csv")
    upload_csv_to_storage(error_csv, f"{request_id_str}_error.csv")

def upload_csv_to_storage(csv_data: StringIO, filename: str):
    """Upload CSV to local storage (replaces Supabase storage)."""
    csv_data.seek(0)
    
    # Write directly to storage directory
    from app.utils.database import STORAGE_DIR
    storage_path = STORAGE_DIR / "documents" / filename
    storage_path.parent.mkdir(parents=True, exist_ok=True)
    
    with open(storage_path, 'wb') as f:
        f.write(csv_data.getvalue().encode())
