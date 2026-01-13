from pydantic import BaseModel
from typing import List, Optional

class Address(BaseModel):
    formatted_address: str
    street_address: str
    city: str
    state: str
    zip: str
    county: str
    status: str

class ProcessedData(BaseModel):
    addresses: List[str]
    verified_addresses: List[Address]

class PageData(BaseModel):
    page_0: ProcessedData

class UploadResponse(BaseModel):
    request_id: str
    message: str

class ProgressResponse(BaseModel):
    status: str
    progress: int
    error: Optional[str] = None 