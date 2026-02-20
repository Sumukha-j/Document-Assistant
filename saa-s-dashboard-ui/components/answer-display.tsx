'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

interface Source {
  documentId: string
  documentName: string
  relevance: number
}

interface AnswerDisplayProps {
  answer: string
  sources: Source[]
}

export function AnswerDisplay({ answer, sources }: AnswerDisplayProps) {
  const [sourcesOpen, setSourcesOpen] = useState(true)

  return (
    <div className="space-y-4">
      {/* Answer Section */}
      <Card className="p-5 md:p-6 rounded-xl border-border/80 shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <span className="text-primary text-sm font-semibold">A</span>
          </div>
          <h3 className="text-sm font-semibold text-foreground">Answer</h3>
        </div>
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap pl-10">
          {answer}
        </p>
      </Card>

      {/* Sources Section */}
      {sources.length > 0 && (
        <Collapsible open={sourcesOpen} onOpenChange={setSourcesOpen}>
          <Card className="p-5 md:p-6 rounded-xl border-border/80 shadow-sm">
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-between p-0 h-auto hover:bg-accent/50 rounded-lg py-2"
              >
                <h3 className="text-sm font-semibold text-foreground">
                  Sources ({sources.length})
                </h3>
                <ChevronDown
                  className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${
                    sourcesOpen ? 'rotate-180' : ''
                  }`}
                />
              </Button>
            </CollapsibleTrigger>

            <CollapsibleContent className="mt-4 space-y-2">
              {sources.map((source, index) => (
                <div
                  key={`${source.documentId}-${index}`}
                  className="p-3 rounded-lg bg-muted/80 border border-border/60 flex items-center gap-3"
                >
                  <div
                    className="flex-shrink-0 w-2 h-10 rounded-full bg-primary/20"
                    style={{ opacity: 0.4 + source.relevance * 0.6 }}
                    aria-hidden
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {source.documentName}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Relevance: {Math.round(source.relevance * 100)}%
                    </p>
                  </div>
                </div>
              ))}
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}
    </div>
  )
}
