from PyPDF2 import PdfReader # type: ignore
from io import BytesIO
import asyncio
from app.services.gpt_service import extract_addresses
from app.services.address_service import verify_addresses
from app.utils.progress import update_progress
from app.constants import BATCH_SIZE, PROGRESS_STAGES

async def process_pdf(
    content: bytes,
    state: str,
    county: str,
    city: str,
    request_id: str,
    stateShort: str
) -> dict:
    try:
        update_progress(request_id, PROGRESS_STAGES['FILE_READ'])
        pdf = PdfReader(BytesIO(content))
        all_text = []
        
        # Extract text from pages
        total_pages = len(pdf.pages)
        for i, page in enumerate(pdf.pages):
            text = page.extract_text()
            if text.strip():
                all_text.append(text)
            progress = PROGRESS_STAGES['FILE_READ'] + (
                (i + 1) / total_pages * 
                (PROGRESS_STAGES['EXTRACTION'] - PROGRESS_STAGES['FILE_READ'])
            )
            update_progress(request_id, int(progress))

        # Process text in batches
        batched_text = [
            "\n=== PAGE BREAK ===\n".join(all_text[i:i + BATCH_SIZE])
            for i in range(0, len(all_text), BATCH_SIZE)
        ]

        # OPTIMIZATION: Extract addresses using GPT in parallel batches (up to 3 at a time)
        all_addresses = []
        batch_size = min(3, len(batched_text))  # Process up to 3 batches in parallel
        
        for batch_start in range(0, len(batched_text), batch_size):
            batch_end = min(batch_start + batch_size, len(batched_text))
            batch_tasks = [
                extract_addresses(batch) 
                for batch in batched_text[batch_start:batch_end]
            ]
            
            # Execute batches in parallel
            batch_results = await asyncio.gather(*batch_tasks, return_exceptions=True)
            
            for result in batch_results:
                if isinstance(result, Exception):
                    print(f"Error extracting addresses: {result}")
                else:
                    all_addresses.extend(result)
            
            # Update progress
            progress = PROGRESS_STAGES['EXTRACTION'] + (
                (batch_end / len(batched_text)) * 
                (PROGRESS_STAGES['GPT_PROCESSING'] - PROGRESS_STAGES['EXTRACTION'])
            )
            update_progress(request_id, int(progress))

        # Verify addresses (already optimized with parallel processing)
        verified_addresses = await verify_addresses(
            all_addresses,
            state,
            county,
            city,
            stateShort,
            request_id
        )

        return {
            "page_0": {
                "addresses": all_addresses,
                "verified_addresses": verified_addresses
            }
        }

    except Exception as e:
        print(f"PDF processing error: {e}")
        raise
