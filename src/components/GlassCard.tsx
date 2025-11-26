'use client'

import { cn } from '@/lib/utils'
import { motion, HTMLMotionProps } from 'framer-motion'
import { forwardRef } from 'react'

interface GlassCardProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'strong' | 'subtle'
  hover?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  (
    {
      className,
      variant = 'default',
      hover = false,
      padding = 'md',
      children,
      ...props
    },
    ref,
  ) => {
    const variantClasses = {
      default: 'glass',
      strong: 'glass-strong',
      subtle: 'glass-subtle',
    }

    const paddingClasses = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    }

    return (
      <motion.div
        ref={ref}
        className={cn(
          'rounded-3xl',
          variantClasses[variant],
          paddingClasses[padding],
          hover &&
            'transition-all duration-300 ease-out hover:-translate-y-1 hover:bg-white/90 hover:shadow-xl',
          className,
        )}
        {...props}
      >
        {children}
      </motion.div>
    )
  },
)

GlassCard.displayName = 'GlassCard'

export { GlassCard }
