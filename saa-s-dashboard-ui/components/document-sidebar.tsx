'use client'

import { useEffect, useState } from 'react'
import { FileText, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getDocuments } from '@/lib/api'

interface Document {
  id: string
  name: string
  size: number
  uploadedAt: string
}

interface DocumentSidebarProps {
  onDocumentsChange?: () => void
}

export function DocumentSidebar({ onDocumentsChange }: DocumentSidebarProps) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = async () => {
    try {
      setLoading(true)
      setError(null)
      const docs = await getDocuments()
      setDocuments(docs)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load documents')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    await loadDocuments()
    onDocumentsChange?.()
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div className="h-full flex flex-col bg-sidebar border-r border-sidebar-border">
      {/* Header */}
      <div className="p-5 border-b border-sidebar-border">
        <h2 className="font-semibold text-sm text-sidebar-foreground">Documents</h2>
        <p className="text-xs text-sidebar-foreground/70 mt-1">
          {documents.length} file{documents.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Documents List */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-1.5">
          {loading && (
            <p className="text-xs text-sidebar-foreground/70 text-center py-6">
              Loading documents...
            </p>
          )}

          {error && (
            <p className="text-xs text-destructive text-center py-4 px-3">
              {error}
            </p>
          )}

          {!loading && documents.length === 0 && !error && (
            <p className="text-xs text-sidebar-foreground/60 text-center py-6 px-3">
              No documents uploaded yet
            </p>
          )}

          {documents.map((doc) => (
            <div
              key={doc.id}
              className="p-3 rounded-lg bg-sidebar-accent/50 hover:bg-sidebar-accent border border-sidebar-border/50 transition-colors cursor-pointer group"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-md bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">
                    {doc.name}
                  </p>
                  <p className="text-xs text-sidebar-foreground/60 mt-0.5">
                    {formatFileSize(doc.size)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-3 border-t border-sidebar-border">
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={loading}
          className="w-full border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-2" />
          Refresh
        </Button>
      </div>
    </div>
  )
}
