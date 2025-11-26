'use client'

import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { format } from 'date-fns'

interface ChatBubbleProps {
  role: 'user' | 'ai'
  text: string
  timestamp?: Date
  showTimestamp?: boolean
}

export function ChatBubble({
  role,
  text,
  timestamp,
  showTimestamp = false,
}: ChatBubbleProps) {
  const isUser = role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn('flex', isUser ? 'justify-end' : 'justify-start')}
    >
      <div className={cn('max-w-[80%] space-y-1', isUser && 'items-end')}>
        <div
          className={cn(
            isUser ? 'chat-bubble-user' : 'chat-bubble-ai',
            'shadow-sm',
          )}
        >
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{text}</p>
        </div>

        {showTimestamp && timestamp && (
          <p
            className={cn(
              'px-2 text-xs text-muted-foreground',
              isUser && 'text-right',
            )}
          >
            {format(timestamp, 'h:mm a')}
          </p>
        )}
      </div>
    </motion.div>
  )
}

// Typing indicator component
export function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex justify-start"
    >
      <div className="chat-bubble-ai">
        <div className="typing-indicator">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
      </div>
    </motion.div>
  )
}
