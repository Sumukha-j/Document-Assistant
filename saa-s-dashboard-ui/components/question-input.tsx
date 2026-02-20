'use client'

import { useState } from 'react'
import { Send, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { askQuestion } from '@/lib/api'

interface Source {
  documentId: string
  documentName: string
  relevance: number
}

interface QuestionInputProps {
  onAnswer?: (answer: string, sources: Source[]) => void
}

export function QuestionInput({ onAnswer }: QuestionInputProps) {
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    if (!question.trim()) return

    try {
      setLoading(true)
      setError(null)
      const result = await askQuestion(question)
      onAnswer?.(result.answer, result.sources)
      setQuestion('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get answer')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="space-y-3">
      <Textarea
        placeholder="Ask a question about your documents... (Ctrl+Enter to submit)"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={loading}
        className="min-h-28 resize-none rounded-xl border-input bg-background/50 focus-visible:ring-primary/30 placeholder:text-muted-foreground/70"
      />

      {error && (
        <p className="text-sm text-destructive rounded-lg bg-destructive/10 px-3 py-2">
          {error}
        </p>
      )}

      <Button
        onClick={handleSubmit}
        disabled={loading || !question.trim()}
        className="w-full h-11 rounded-lg font-medium shadow-sm"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Send className="w-4 h-4 mr-2" />
            Submit Question
          </>
        )}
      </Button>
    </div>
  )
}
