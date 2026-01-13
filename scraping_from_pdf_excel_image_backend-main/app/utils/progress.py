from typing import Dict

# Global dictionary to track progress
progress_tracker: Dict[str, float] = {}

# Error storage
error_store: Dict[str, str] = {}

def update_progress(request_id: str, progress: float) -> None:
    """Update progress for a request."""
    print(f"Updating progress for {request_id}: {progress}")
    rounded_progress = round(progress, 1)
    progress_tracker[request_id] = rounded_progress
    progress_store.set(f"progress:{request_id}", rounded_progress)

class ProgressStore:
    """Simple in-memory storage for progress and errors."""
    
    def __init__(self):
        self._progress: Dict[str, float] = {}
        self._errors: Dict[str, str] = {}
    
    def get(self, key: str):
        """Get value from store."""
        # Handle progress:request_id format
        if key.startswith("progress:"):
            request_id = key.replace("progress:", "")
            return self._progress.get(request_id, 0)
        # Handle error:request_id format
        elif key.startswith("error:"):
            request_id = key.replace("error:", "")
            return self._errors.get(request_id)
        return None
    
    def set(self, key: str, value) -> None:
        """Set value in store."""
        # Handle progress:request_id format
        if key.startswith("progress:"):
            request_id = key.replace("progress:", "")
            self._progress[request_id] = value
        # Handle error:request_id format
        elif key.startswith("error:"):
            request_id = key.replace("error:", "")
            self._errors[request_id] = value

# Global progress store instance
progress_store = ProgressStore()
