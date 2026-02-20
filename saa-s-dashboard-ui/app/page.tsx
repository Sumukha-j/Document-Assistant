'use client'

import { useState } from 'react'
import { DocumentSidebar } from '@/components/document-sidebar'
import { FileUpload } from '@/components/file-upload'
import { QuestionInput } from '@/components/question-input'
import { AnswerDisplay } from '@/components/answer-display'
import { Card } from '@/components/ui/card'

interface Source {
  documentId: string
  documentName: string
  relevance: number
}

export default function Page() {
  const [answer, setAnswer] = useState<string | null>(null)
  const [sources, setSources] = useState<Source[]>([])
  const [refreshKey, setRefreshKey] = useState(0)

  const handleAnswer = (newAnswer: string, newSources: Source[]) => {
    setAnswer(newAnswer)
    setSources(newSources)
  }

  const handleUploadSuccess = () => {
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="h-screen flex bg-gradient-to-br from-background via-background to-accent/20">
      {/* Sidebar */}
      <aside className="hidden md:flex md:w-64 lg:w-72 flex-col flex-shrink-0">
        <DocumentSidebar key={refreshKey} onDocumentsChange={handleUploadSuccess} />
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-3xl mx-auto p-5 md:p-8 lg:p-10">
          {/* Header */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <span className="text-primary text-lg font-semibold">D</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">
                Document Assistant
              </h1>
            </div>
            <p className="text-muted-foreground text-base md:text-lg max-w-xl">
              Upload documents and ask questions to get intelligent answers
            </p>
          </div>

          {/* Upload Section */}
          <Card className="p-6 md:p-8 mb-6 shadow-sm border-border/80 bg-card/80 backdrop-blur-sm">
            <h2 className="text-base font-semibold text-foreground mb-1 flex items-center gap-2">
              <span className="text-primary">Upload</span>
              Documents
            </h2>
            <p className="text-xs text-muted-foreground mb-4">Add a .txt file to search later</p>
            <FileUpload onUploadSuccess={handleUploadSuccess} />
          </Card>

          {/* Question Section */}
          <Card className="p-6 md:p-8 mb-6 shadow-sm border-border/80 bg-card/80 backdrop-blur-sm">
            <h2 className="text-base font-semibold text-foreground mb-1 flex items-center gap-2">
              <span className="text-primary">Ask</span>
              a Question
            </h2>
            <p className="text-xs text-muted-foreground mb-4">Get answers from your uploaded content</p>
            <QuestionInput onAnswer={handleAnswer} />
          </Card>

          {/* Answer Section */}
          {answer && (
            <div className="mb-8">
              <AnswerDisplay answer={answer} sources={sources} />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
