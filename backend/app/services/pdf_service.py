import os
from pypdf import PdfReader

def extract_text_from_file(file_path: str) -> str:
    if not os.path.exists(file_path):
        return ""
        
    ext = os.path.splitext(file_path)[1].lower()
    text = ""
    
    try:
        if ext == '.pdf':
            reader = PdfReader(file_path)
            for page in reader.pages:
                text += page.extract_text() + " "
        elif ext in ['.txt', '.csv']:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                text = f.read()
        else:
            # Fallback for docx or other formats in this simple prototype
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                text = f.read()
                
        # Clean up text
        text = " ".join(text.split())
        return text
    except Exception as e:
        print(f"Error extracting text from {file_path}: {e}")
        return ""
