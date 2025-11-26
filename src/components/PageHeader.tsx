'use client'

import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

interface PageHeaderProps {
  title: string
  subtitle?: string
  className?: string
  gradient?: boolean
}

export function PageHeader({
  title,
  subtitle,
  className,
  gradient = false,
}: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn('text-center', className)}
    >
      <h1
        className={cn(
          'text-4xl font-bold tracking-tight md:text-5xl',
          gradient ? 'text-gradient' : 'text-foreground',
        )}
      >
        {title}
      </h1>
      {subtitle && (
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          {subtitle}
        </p>
      )}
    </motion.div>
  )
}
