'use client'

import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

interface LoadingTypingIndicatorProps {
  className?: string
  text?: string
}

export function LoadingTypingIndicator({
  className,
  text = 'AI is thinking',
}: LoadingTypingIndicatorProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn('flex items-center gap-2 text-muted-foreground', className)}
    >
      <span className="text-sm">{text}</span>
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-current"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
    </motion.div>
  )
}

// Full page loading state
export function PageLoader({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="h-8 w-8 rounded-full border-2 border-blue-500 border-t-transparent"
      />
      <p className="text-muted-foreground">{message}</p>
    </div>
  )
}

// Skeleton loader for cards
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('glass space-y-4 rounded-3xl p-6', className)}>
      <div className="h-4 w-3/4 animate-pulse rounded-full bg-gray-200/50" />
      <div className="h-3 w-1/2 animate-pulse rounded-full bg-gray-200/50" />
      <div className="h-3 w-2/3 animate-pulse rounded-full bg-gray-200/50" />
    </div>
  )
}
