'use client'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Send, RotateCcw, Square } from 'lucide-react'
import { KeyboardEvent, useState, useRef, useEffect } from 'react'

interface MessageInputBarProps {
  onSend: (message: string) => void
  onRegenerate?: () => void
  onEndSession?: () => void
  disabled?: boolean
  placeholder?: string
  showRegenerate?: boolean
  showEndSession?: boolean
  className?: string
}

export function MessageInputBar({
  onSend,
  onRegenerate,
  onEndSession,
  disabled = false,
  placeholder = 'Type your message...',
  showRegenerate = true,
  showEndSession = true,
  className,
}: MessageInputBarProps) {
  const [message, setMessage] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSend(message.trim())
      setMessage('')
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }, [message])

  return (
    <div className={cn('glass-strong rounded-2xl p-3', className)}>
      <div className="flex items-end gap-3">
        {/* Input */}
        <div className="relative flex-1">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            className={cn(
              'max-h-[120px] min-h-[44px] resize-none rounded-xl border-0 bg-white/50',
              'focus:bg-white/80 focus:ring-2 focus:ring-blue-500/20',
              'placeholder:text-muted-foreground/60',
            )}
          />
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {showRegenerate && onRegenerate && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onRegenerate}
              disabled={disabled}
              className="h-10 w-10 rounded-xl hover:bg-white/80"
              title="Regenerate last response"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}

          <Button
            onClick={handleSend}
            disabled={!message.trim() || disabled}
            className={cn(
              'h-10 rounded-xl px-4',
              'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
              'text-white shadow-md transition-all hover:shadow-lg',
            )}
          >
            <Send className="h-4 w-4" />
          </Button>

          {showEndSession && onEndSession && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onEndSession}
              className="h-10 w-10 rounded-xl text-red-600 hover:bg-red-100 hover:text-red-700"
              title="End session"
            >
              <Square className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
