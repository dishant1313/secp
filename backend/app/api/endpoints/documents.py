import io
import fitz # PyMuPDF
import docx
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.nlp.requirements_extractor import NLPEngine

router = APIRouter()
nlp_engine = NLPEngine()

@router.post("/{project_id}/documents/upload")
async def upload_srs_document(project_id: int, file: UploadFile = File(...)):
    """
    Parses a PDF or DOCX file, extracts raw text, and delegates to the NLP Engine
    to map raw text directly into requirement models.
    """
    try:
        contents = await file.read()
        raw_text = ""

        if file.filename.endswith(".pdf"):
            # Parse PDF
            pdf_doc = fitz.open(stream=contents, filetype="pdf")
            for page in pdf_doc:
                raw_text += page.get_text() + "\n"
                
        elif file.filename.endswith(".docx"):
            # Parse DOCX
            doc_file = io.BytesIO(contents)
            document = docx.Document(doc_file)
            for para in document.paragraphs:
                raw_text += para.text + "\n"
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Please upload .pdf or .docx.")

        if not raw_text.strip():
            raise HTTPException(status_code=400, detail="Document appears to be empty or unreadable.")

        # Process the extracted text with our NLP pipeline
        requirements = nlp_engine.process_text(raw_text)

        return {
            "status": "success",
            "project_id": project_id,
            "filename": file.filename,
            "extracted_character_count": len(raw_text),
            "requirements": requirements
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process document: {str(e)}")
