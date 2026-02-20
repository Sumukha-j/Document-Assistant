from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from embeddings import get_embedding, model as embedding_model
from pydantic import BaseModel
import numpy as np
import re
import torch

class QuestionRequest(BaseModel):
    question: str


app = FastAPI()

documents_store = []

app.add_middleware(
    CORSMiddleware,
    # allow_origins=["http://localhost:3000"],
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    cuda_available = torch.cuda.is_available()
    device = str(embedding_model.device)
    print("\n" + "=" * 60)
    print("  Embedding model device:", device)
    print("  CUDA available:", cuda_available)
    if cuda_available:
        print("  GPU:", torch.cuda.get_device_name(0))
    print("=" * 60 + "\n")


@app.get("/")
def root():
    return {"message": "Backend running"}


@app.get("/device")
def device_info():
    """Return which device the embedding model is using (for GPU verification)."""
    return {
        "device": str(embedding_model.device),
        "cuda_available": torch.cuda.is_available(),
        "gpu_name": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
    }


@app.get("/documents")
def list_documents():
    names = list({item["document"] for item in documents_store})
    return [
        {"id": n, "name": n, "size": 0, "uploadedAt": ""}
        for n in names
    ]


# -------------------------
# Chunking
# -------------------------

def chunk_text(text, chunk_size=500):
    chunks = []
    for i in range(0, len(text), chunk_size):
        chunks.append(text[i:i+chunk_size])
    return chunks


# -------------------------
# Similarity
# -------------------------

def cosine_similarity(a, b):
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))


def retrieve_similar_chunks(query, top_k=3):
    query_embedding = get_embedding(query)

    scores = []

    for item in documents_store:
        score = cosine_similarity(query_embedding, item["embedding"])
        scores.append((score, item))

    scores.sort(key=lambda x: x[0], reverse=True)

    return [item for _, item in scores[:top_k]]


# -------------------------
# Extract Relevant Content
# -------------------------

def extract_relevant_content(chunk, query):
    """
    Extract the most relevant section from the chunk based on query.
    """
    lines = [line.strip() for line in chunk.split('\n')]
    query_lower = query.lower()
    
    # Find all section headers (lines ending with :)
    sections = []
    current_section = None
    current_content = []
    
    for line in lines:
        if line.endswith(':'):
            # Save previous section if exists
            if current_section is not None:
                sections.append({
                    'header': current_section,
                    'content': current_content.copy()
                })
            # Start new section
            current_section = line
            current_content = []
        elif line:
            # Add to current section
            if current_section is not None:
                current_content.append(line)
            else:
                # Content before any header
                current_content.append(line)
    
    # Don't forget the last section
    if current_section is not None:
        sections.append({
            'header': current_section,
            'content': current_content.copy()
        })
    
    # Score each section based on query
    best_section = None
    best_score = 0
    
    for section in sections:
        header_lower = section['header'].lower()
        content_text = ' '.join(section['content']).lower()
        
        # Calculate score based on header match
        score = 0
        query_words = query_lower.split()
        
        for word in query_words:
            if word in header_lower:
                score += 10  # Header match is very important
            if word in content_text:
                score += 1
        
        if score > best_score:
            best_score = score
            best_section = section
    
    # If we found a good section, return it
    if best_section and best_score > 0:
        result = [best_section['header']]
        result.extend(best_section['content'])
        return '\n'.join(result)
    
    # Fallback: score individual sentences
    all_sentences = []
    for line in lines:
        if line:
            all_sentences.append(line)
    
    scored_sentences = []
    for sentence in all_sentences:
        score = sum(1 for word in query_lower.split() if word in sentence.lower())
        scored_sentences.append((score, sentence))
    
    scored_sentences.sort(reverse=True, key=lambda x: x[0])
    
    # Return top 3 sentences with score > 0
    result = [sent for score, sent in scored_sentences if score > 0][:3]
    
    if result:
        return '\n'.join(result)
    
    # Last resort: return first 3 lines
    return '\n'.join([l for l in lines if l][:3])


# -------------------------
# Upload Endpoint
# -------------------------

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):

    global documents_store
    documents_store = []  # reset for now

    if not file.filename.endswith(".txt"):
        return {"error": "Only .txt files supported"}

    content = await file.read()
    text = content.decode("utf-8")

    chunks = chunk_text(text)

    for chunk in chunks:
        embedding = get_embedding(chunk)

        documents_store.append({
            "document": file.filename,
            "chunk": chunk,
            "embedding": embedding
        })

    return {
        "filename": file.filename,
        "chunks": len(chunks),
        "message": "Document embedded and stored"
    }


# -------------------------
# Ask Endpoint
# -------------------------

@app.post("/ask")
def ask_question(request: QuestionRequest):
    query = request.question

    top_chunks = retrieve_similar_chunks(query)

    if not top_chunks:
        return {
            "answer": "No relevant information found.",
            "sources": []
        }

    best_chunk = top_chunks[0]["chunk"]
    clean_answer = extract_relevant_content(best_chunk, query)

    return {
        "answer": clean_answer,
        "sources": [
            {
                "document": item["document"],
                "content": item["chunk"]
            }
            for item in top_chunks
        ]
    }