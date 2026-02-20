'use client'

import { useRef, useState } from 'react'
import { Upload, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { uploadDocument } from '@/lib/api'

interface FileUploadProps {
  onUploadSuccess?: () => void
}

export function FileUpload({ onUploadSuccess }: FileUploadProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setLoading(true)
      setError(null)
      setSuccess(false)

      // Basic validation
      const maxSize = 50 * 1024 * 1024 // 50MB
      if (file.size > maxSize) {
        throw new Error('File size exceeds 50MB limit')
      }

      await uploadDocument(file)
      setSuccess(true)
      onUploadSuccess?.()

      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload document')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        onClick={() => !loading && fileInputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && !loading && fileInputRef.current?.click()}
        className="flex gap-2 rounded-xl border-2 border-dashed border-input hover:border-primary/40 hover:bg-accent/30 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          disabled={loading}
          className="hidden"
          accept=".txt"
        />
        <Button
          type="button"
          onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
          disabled={loading}
          className="m-3 flex-1 h-11 rounded-lg font-medium"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Upload Document
            </>
          )}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Only .txt files are supported
      </p>

      {error && (
        <p className="text-sm text-destructive rounded-lg bg-destructive/10 px-3 py-2">
          {error}
        </p>
      )}

      {success && (
        <p className="text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          Document uploaded successfully
        </p>
      )}
    </div>
  )
}
