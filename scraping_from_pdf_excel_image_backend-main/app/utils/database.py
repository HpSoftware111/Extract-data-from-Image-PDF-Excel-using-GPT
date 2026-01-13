"""
SQLite Database Helper Module
Replaces Supabase functionality with SQLite
"""
import sqlite3
import json
import os
from pathlib import Path
from typing import List, Dict, Any, Optional
from contextlib import contextmanager
from app.config import settings

# Database file path
DB_DIR = Path("data")
DB_DIR.mkdir(exist_ok=True)
DB_PATH = DB_DIR / "documents.db"

# Storage directory for CSV files
STORAGE_DIR = DB_DIR / "storage"
STORAGE_DIR.mkdir(exist_ok=True)


def get_db_connection():
    """Get a database connection."""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row  # Enable column access by name
    return conn


@contextmanager
def get_db():
    """Context manager for database connections."""
    conn = get_db_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_database():
    """Initialize the database with required tables."""
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Create documents table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                request_id TEXT NOT NULL,
                requested_address TEXT,
                formatted_address TEXT,
                street_address TEXT,
                state TEXT,
                city TEXT,
                zip TEXT,
                county TEXT,
                status INTEGER DEFAULT 1,
                filename TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                modified INTEGER DEFAULT 0,
                batch_data_response TEXT
            )
        """)
        
        # Create indexes for better performance
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_documents_request_id 
            ON documents(request_id)
        """)
        
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_documents_status 
            ON documents(status)
        """)
        
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_documents_id 
            ON documents(id)
        """)
        
        print(f"Database initialized at {DB_PATH}")


class Database:
    """Database helper class to replace Supabase functionality."""
    
    def __init__(self):
        init_database()
        self.storage = Storage()
    
    def table(self, table_name: str):
        """Return a table query builder (for compatibility with Supabase API)."""
        return TableQueryBuilder(table_name)
    
    def from_(self, table_name: str):
        """Alternative method to access table (Supabase API compatibility)."""
        return TableQueryBuilder(table_name)


class TableQueryBuilder:
    """Query builder to mimic Supabase's query API."""
    
    def __init__(self, table_name: str):
        self.table_name = table_name
        self._conditions = []
        self._select_fields = "*"
        self._limit_value = None
        self._order_by = None
    
    def select(self, fields: str = "*"):
        """Set fields to select."""
        self._select_fields = fields
        return self
    
    def eq(self, column: str, value: Any):
        """Add equality condition."""
        # Handle status field: convert string 'true'/'false' to INTEGER
        if column == 'status' and isinstance(value, str):
            value = 1 if value.lower() == 'true' else 0
        elif column == 'status' and isinstance(value, bool):
            value = 1 if value else 0
        self._conditions.append((column, "=", value))
        return self
    
    def ne(self, column: str, value: Any):
        """Add not equal condition."""
        self._conditions.append((column, "!=", value))
        return self
    
    def limit(self, count: int):
        """Set limit."""
        self._limit_value = count
        return self
    
    def order(self, column: str, ascending: bool = True):
        """Set order by."""
        direction = "ASC" if ascending else "DESC"
        self._order_by = f"{column} {direction}"
        return self
    
    def single(self):
        """Return single result."""
        self._limit_value = 1
        return self
    
    def execute(self):
        """Execute the query."""
        with get_db() as conn:
            cursor = conn.cursor()
            
            # Build WHERE clause
            where_clause = ""
            params = []
            if self._conditions:
                conditions = []
                for col, op, val in self._conditions:
                    conditions.append(f"{col} {op} ?")
                    params.append(val)
                where_clause = "WHERE " + " AND ".join(conditions)
            
            # Build ORDER BY clause
            order_clause = ""
            if self._order_by:
                order_clause = f"ORDER BY {self._order_by}"
            
            # Build LIMIT clause
            limit_clause = ""
            if self._limit_value:
                limit_clause = f"LIMIT {self._limit_value}"
            
            # Execute query
            query = f"""
                SELECT {self._select_fields} 
                FROM {self.table_name} 
                {where_clause} 
                {order_clause} 
                {limit_clause}
            """
            
            cursor.execute(query, params)
            rows = cursor.fetchall()
            
            # Convert rows to dictionaries and handle JSON fields
            def row_to_dict(row):
                d = dict(row)
                # Convert status INTEGER to string 'true'/'false' (frontend expects string)
                if 'status' in d:
                    d['status'] = 'true' if d['status'] else 'false'
                # Parse JSON fields
                if 'batch_data_response' in d and d['batch_data_response']:
                    try:
                        d['batch_data_response'] = json.loads(d['batch_data_response'])
                    except:
                        pass
                return d
            
            # Handle single result (for .single() method)
            if self._limit_value == 1:
                if rows:
                    return MockResponse(data=row_to_dict(rows[0]))
                else:
                    return MockResponse(data=None)
            else:
                # Return list (empty list if no results)
                return MockResponse(data=[row_to_dict(row) for row in rows])
    
    def insert(self, data: Dict[str, Any]):
        """Insert data into table."""
        return InsertQueryBuilder(self.table_name, data)
    
    def update(self, data: Dict[str, Any]):
        """Update data in table."""
        return UpdateQueryBuilder(self.table_name, data, self._conditions)
    
    def delete(self):
        """Delete from table."""
        return DeleteQueryBuilder(self.table_name, self._conditions)


class InsertQueryBuilder:
    """Builder for INSERT queries."""
    
    def __init__(self, table_name: str, data: Dict[str, Any]):
        self.table_name = table_name
        self.data = data
    
    def execute(self):
        """Execute insert."""
        with get_db() as conn:
            cursor = conn.cursor()
            
            # Handle JSON fields and boolean status
            insert_data = self.data.copy()
            if 'batch_data_response' in insert_data and isinstance(insert_data['batch_data_response'], dict):
                insert_data['batch_data_response'] = json.dumps(insert_data['batch_data_response'])
            # Convert boolean status to INTEGER (0/1) for SQLite
            if 'status' in insert_data and isinstance(insert_data['status'], bool):
                insert_data['status'] = 1 if insert_data['status'] else 0
            
            columns = ", ".join(insert_data.keys())
            placeholders = ", ".join(["?" for _ in insert_data])
            values = list(insert_data.values())
            
            query = f"INSERT INTO {self.table_name} ({columns}) VALUES ({placeholders})"
            cursor.execute(query, values)
            
            return MockResponse(data=insert_data, count=1)


class UpdateQueryBuilder:
    """Builder for UPDATE queries."""
    
    def __init__(self, table_name: str, data: Dict[str, Any], conditions: List):
        self.table_name = table_name
        self.data = data
        self.conditions = conditions
    
    def eq(self, column: str, value: Any):
        """Add equality condition."""
        self.conditions.append((column, "=", value))
        return self
    
    def execute(self):
        """Execute update."""
        with get_db() as conn:
            cursor = conn.cursor()
            
            # Handle JSON fields and boolean status
            update_data = self.data.copy()
            if 'batch_data_response' in update_data and isinstance(update_data['batch_data_response'], dict):
                update_data['batch_data_response'] = json.dumps(update_data['batch_data_response'])
            # Convert boolean status to INTEGER (0/1) for SQLite
            if 'status' in update_data and isinstance(update_data['status'], bool):
                update_data['status'] = 1 if update_data['status'] else 0
            
            # Build SET clause
            set_clause = ", ".join([f"{key} = ?" for key in update_data.keys()])
            values = list(update_data.values())
            
            # Build WHERE clause
            where_clause = ""
            if self.conditions:
                conditions = []
                for col, op, val in self.conditions:
                    conditions.append(f"{col} {op} ?")
                    values.append(val)
                where_clause = "WHERE " + " AND ".join(conditions)
            
            query = f"UPDATE {self.table_name} SET {set_clause} {where_clause}"
            cursor.execute(query, values)
            
            return MockResponse(data=update_data, count=cursor.rowcount)


class DeleteQueryBuilder:
    """Builder for DELETE queries."""
    
    def __init__(self, table_name: str, conditions: List):
        self.table_name = table_name
        self.conditions = conditions
    
    def execute(self):
        """Execute delete."""
        with get_db() as conn:
            cursor = conn.cursor()
            
            # Build WHERE clause
            where_clause = ""
            params = []
            if self.conditions:
                conditions = []
                for col, op, val in self.conditions:
                    conditions.append(f"{col} {op} ?")
                    params.append(val)
                where_clause = "WHERE " + " AND ".join(conditions)
            
            query = f"DELETE FROM {self.table_name} {where_clause}"
            cursor.execute(query, params)
            
            return MockResponse(data={}, count=cursor.rowcount)


class MockResponse:
    """Mock response object to mimic Supabase response."""
    
    def __init__(self, data: Any, count: int = None):
        self.data = data
        self.count = count


class Storage:
    """Local file storage to replace Supabase storage."""
    
    def __init__(self, bucket: str = "documents"):
        self.bucket = bucket
        self.storage_path = STORAGE_DIR / bucket
        self.storage_path.mkdir(parents=True, exist_ok=True)
    
    def from_(self, bucket: str):
        """Get storage for a specific bucket."""
        return Storage(bucket)
    
    def upload(self, path: str, file: Any, file_options: Dict = None):
        """Upload a file to local storage."""
        file_path = self.storage_path / path
        
        # Write file
        if hasattr(file, 'read'):
            # File-like object
            with open(file_path, 'wb') as f:
                f.write(file.read())
        else:
            # Path string
            import shutil
            shutil.copy2(file, file_path)
        
        return {"path": str(file_path)}
    
    def create_signed_url(self, path: str, expiry_duration: int = 3600):
        """Create a signed URL (returns local file path for development)."""
        file_path = self.storage_path / path
        if file_path.exists():
            # Return URL that can be served by FastAPI
            return f"/storage/{self.bucket}/{path}"
        return "No doc found"
    
    def list(self):
        """List files in storage."""
        files = []
        for file_path in self.storage_path.iterdir():
            if file_path.is_file():
                files.append({"name": file_path.name})
        return files


# Create database instance
db = Database()

# Create storage instance
storage = Storage()
