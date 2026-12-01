
import pymupdf


MAX_PAGES = 30


def extract_resume_text(file_bytes: bytes) -> dict:
    """
    Extract text from a PDF resume.
    """

    with pymupdf.open(
        stream=file_bytes,
        filetype="pdf"
    ) as document:

        # Check encrypted PDF
        if document.needs_pass:
            raise ValueError("Password-protected PDFs are not supported.")

        # Check page limit
        if len(document) > MAX_PAGES:
            raise ValueError("PDF cannot contain more than 30 pages.")

        extracted_text = []

        # Extract text from every page
        for page_number, page in enumerate(document, start=1):

            page_text = page.get_text("text")

            if page_text.strip():
                extracted_text.append(page_text)

        # Combine all pages
        full_text = "\n".join(extracted_text).strip()

        # Reject image-only or empty PDFs
        if not full_text:
            raise ValueError(
                "No readable text found. This PDF may require OCR."
            )

        return {
            "total_pages": len(document),
            "extracted_characters": len(full_text),
            "extracted_text": full_text
        }
