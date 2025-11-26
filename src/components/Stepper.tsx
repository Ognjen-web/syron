'use client'

import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'
import { motion } from 'framer-motion'

interface Step {
  id: number
  label: string
}

interface StepperProps {
  steps: Step[]
  currentStep: number
  className?: string
}

export function Stepper({ steps, currentStep, className }: StepperProps) {
  return (
    <div className={cn('flex items-center justify-center gap-2', className)}>
      {steps.map((step, index) => {
        const isCompleted = step.id < currentStep
        const isCurrent = step.id === currentStep
        const isUpcoming = step.id > currentStep

        return (
          <div key={step.id} className="flex items-center">
            {/* Step circle */}
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition-all duration-300',
                isCompleted &&
                  'bg-gradient-to-r from-blue-500 to-purple-500 text-white',
                isCurrent &&
                  'glass-strong border-2 border-blue-500 text-blue-600',
                isUpcoming && 'glass text-muted-foreground',
              )}
            >
              {isCompleted ? <Check className="h-5 w-5" /> : step.id}
            </motion.div>

            {/* Step label (hidden on mobile) */}
            <span
              className={cn(
                'ml-2 hidden text-sm font-medium transition-colors sm:block',
                isCurrent ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {step.label}
            </span>

            {/* Connector line */}
            {index < steps.length - 1 && (
              <div className="mx-2 h-0.5 w-8 overflow-hidden rounded-full bg-border sm:mx-4 sm:w-16">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                  initial={{ width: '0%' }}
                  animate={{ width: isCompleted ? '100%' : '0%' }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
