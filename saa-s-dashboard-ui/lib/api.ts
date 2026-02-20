// API service functions for document management and question answering
// Connects to the FastAPI backend (dashboard_backend)

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

/**
 * Upload a document file to the server
 * @param file - The file to upload (.txt only; backend only supports .txt)
 * @returns Promise with the uploaded document info
 */
export async function uploadDocument(
  file: File
): Promise<{ id: string; name: string; size: number }> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(
      typeof err?.error === 'string' ? err.error : 'Upload failed'
    )
  }

  const data = (await response.json()) as {
    filename: string
    chunks: number
    message?: string
  }
  return {
    id: data.filename,
    name: data.filename,
    size: file.size,
  }
}

/**
 * Fetch list of uploaded documents from the backend
 * @returns Promise with array of documents
 */
export async function getDocuments(): Promise<
  Array<{ id: string; name: string; size: number; uploadedAt: string }>
> {
  const response = await fetch(`${API_BASE}/documents`)

  if (!response.ok) {
    throw new Error('Failed to load documents')
  }

  const data = (await response.json()) as Array<{
    id: string
    name: string
    size: number
    uploadedAt: string
  }>
  return data
}

/** Backend source shape: { document, content } */
interface BackendSource {
  document: string
  content: string
}

/**
 * Submit a question about uploaded documents
 * @param question - The question to ask
 * @returns Promise with the answer and sources (mapped to UI shape)
 */
export async function askQuestion(question: string): Promise<{
  answer: string
  sources: Array<{
    documentId: string
    documentName: string
    relevance: number
  }>
}> {
  const response = await fetch(`${API_BASE}/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  })

  if (!response.ok) {
    throw new Error('Failed to get answer')
  }

  const data = (await response.json()) as {
    answer: string
    sources: BackendSource[]
  }

  // Map backend sources (document, content) to UI shape (documentId, documentName, relevance)
  // Backend does not return relevance; use order-based placeholder (1, 0.9, 0.8, ...)
  const sources = (data.sources ?? []).map((item: BackendSource, index: number) => ({
    documentId: item.document,
    documentName: item.document,
    relevance: Math.max(0, 1 - index * 0.1),
  }))

  return {
    answer: data.answer ?? 'No relevant information found.',
    sources,
  }
}
