'use client'

import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

interface ScoreCircleProps {
  score: number
  maxScore?: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

export function ScoreCircle({
  score,
  maxScore = 10,
  size = 'md',
  showLabel = true,
  className,
}: ScoreCircleProps) {
  const percentage = (score / maxScore) * 100
  const circumference = 2 * Math.PI * 45 // radius = 45
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  const sizeClasses = {
    sm: 'w-20 h-20',
    md: 'w-32 h-32',
    lg: 'w-40 h-40',
  }

  const textSizeClasses = {
    sm: 'text-xl',
    md: 'text-3xl',
    lg: 'text-4xl',
  }

  const getScoreColor = (score: number) => {
    if (score >= 8)
      return { stroke: 'url(#gradient-green)', text: 'text-green-600' }
    if (score >= 6)
      return { stroke: 'url(#gradient-blue)', text: 'text-blue-600' }
    if (score >= 4)
      return { stroke: 'url(#gradient-yellow)', text: 'text-yellow-600' }
    return { stroke: 'url(#gradient-red)', text: 'text-red-600' }
  }

  const colors = getScoreColor(score)

  return (
    <div
      className={cn(
        'relative flex items-center justify-center',
        sizeClasses[size],
        className,
      )}
    >
      <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="gradient-green" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
          <linearGradient id="gradient-blue" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
          <linearGradient
            id="gradient-yellow"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="gradient-red" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>

        {/* Background circle */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-gray-200"
        />

        {/* Progress circle */}
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke={colors.stroke}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </svg>

      {/* Score text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className={cn('font-bold', textSizeClasses[size], colors.text)}
        >
          {score}
        </motion.span>
        {showLabel && (
          <span className="mt-1 text-xs text-muted-foreground">
            out of {maxScore}
          </span>
        )}
      </div>
    </div>
  )
}
