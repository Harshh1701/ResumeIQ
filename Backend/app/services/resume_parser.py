
import re
from io import BytesIO

from pypdf import PdfReader
from docx import Document


def clean_text(text: str) -> str:
    """
    Remove unnecessary whitespace and clean extracted text.
    """

    text = text.replace("\x00", " ")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n\s*\n+", "\n\n", text)

    return text.strip()


def extract_pdf_text(file_content: bytes) -> str:
    """
    Extract text from a PDF file.
    """

    pdf_file = BytesIO(file_content)
    reader = PdfReader(pdf_file)

    extracted_text = []

    for page in reader.pages:
        page_text = page.extract_text() or ""
        extracted_text.append(page_text)

    return "\n".join(extracted_text)


def extract_docx_text(file_content: bytes) -> str:
    """
    Extract text from a DOCX file, including tables.
    """

    document = Document(BytesIO(file_content))

    extracted_text = []

    # Extract paragraphs
    for paragraph in document.paragraphs:
        if paragraph.text.strip():
            extracted_text.append(paragraph.text)

    # Extract table content
    for table in document.tables:
        for row in table.rows:
            row_text = [
                cell.text.strip()
                for cell in row.cells
                if cell.text.strip()
            ]

            if row_text:
                extracted_text.append(" | ".join(row_text))

    return "\n".join(extracted_text)


def extract_resume_text(file_content: bytes, filename: str) -> str:
    """
    Detect file format and extract resume text.
    """

    extension = filename.rsplit(".", 1)[-1].lower()

    if extension == "pdf":
        text = extract_pdf_text(file_content)

    elif extension == "docx":
        text = extract_docx_text(file_content)

    else:
        raise ValueError("Unsupported file format.")

    cleaned_text = clean_text(text)

    if not cleaned_text:
        raise ValueError(
            "No readable text found. The PDF may be scanned or image-based."
        )

    return cleaned_text
