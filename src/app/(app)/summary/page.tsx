'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Separator } from '@/components/ui/separator'
import {
  Container,
  GlassCard,
  PageHeader,
  ScoreCircle,
  StaggerContainer,
  StaggerItem,
  PageLoader,
  ChatBubble,
} from '@/components'
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  Home,
  FileText,
  ThumbsUp,
  Target,
} from 'lucide-react'
import {
  useConversationStore,
  useMessages,
  useSummary,
  useSessionConfig,
} from '@/state/useConversationStore'
import { generateSessionSummary } from '@/ai/summary-engine'
import type { SessionSummary } from '@/types'

export default function SummaryPage() {
  const router = useRouter()
  const messages = useMessages()
  const existingSummary = useSummary()
  const config = useSessionConfig()
  const { setSummary, saveSummaryToDB, resetAll } = useConversationStore()

  const [isLoading, setIsLoading] = useState(!existingSummary)
  const [summary, setLocalSummary] = useState<SessionSummary | null>(
    existingSummary,
  )

  // Generate summary on mount if not already generated
  useEffect(() => {
    if (!existingSummary && messages.length > 0) {
      let isMounted = true
      let isGenerating = false
      
      const generateSummary = async () => {
        // Prevent duplicate calls
        if (isGenerating) {
          console.log('Summary generation already in progress, skipping...')
          return
        }
        
        isGenerating = true
        setIsLoading(true)
        
        try {
          const result = await generateSessionSummary({
            messages,
            goal: config.goal,
            persona: config.persona,
            objections: config.objections,
          })
          
          // Only update if component is still mounted
          if (isMounted) {
            setLocalSummary(result)
            setSummary(result)
            // Save to database
            await saveSummaryToDB(result)
            setIsLoading(false)
          }
        } catch (error) {
          console.error('Error generating summary:', error)
          if (isMounted) {
            setIsLoading(false)
          }
        } finally {
          isGenerating = false
        }
      }
      
      generateSummary()
      
      return () => {
        isMounted = false
      }
    } else if (existingSummary) {
      setLocalSummary(existingSummary)
      setIsLoading(false)
    }
  }, [existingSummary, messages.length, config.goal, config.persona, config.objections, setSummary, saveSummaryToDB])

  const handleNewSession = () => {
    resetAll()
    router.push('/train')
  }

  const handleBackToDashboard = () => {
    resetAll()
    router.push('/dashboard')
  }

  // Loading state
  if (isLoading) {
    return (
      <Container size="sm">
        <GlassCard className="py-16">
          <PageLoader message="Analyzing your conversation..." />
        </GlassCard>
      </Container>
    )
  }

  // No session data
  if (!summary || messages.length === 0) {
    return (
      <Container size="sm">
        <GlassCard className="py-12 text-center">
          <FileText className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <h2 className="mb-2 text-xl font-semibold">No Session Data</h2>
          <p className="mb-6 text-muted-foreground">
            Complete a training session to see your summary and feedback.
          </p>
          <Button
            onClick={() => router.push('/train')}
            className="btn-primary rounded-xl"
          >
            Start New Training
          </Button>
        </GlassCard>
      </Container>
    )
  }

  return (
    <Container size="md">
      <PageHeader
        title="Session Complete!"
        subtitle="Here's how you did in this training session"
        className="mb-8"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Summary Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <GlassCard variant="strong">
              <div className="mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <h2 className="text-lg font-semibold">Summary</h2>
              </div>
              <p className="leading-relaxed text-muted-foreground">
                {summary.summary}
              </p>
            </GlassCard>
          </motion.div>

          {/* Strengths & Improvements */}
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Strengths */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <GlassCard className="h-full">
                <div className="mb-4 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                    <ThumbsUp className="h-4 w-4 text-green-600" />
                  </div>
                  <h3 className="font-semibold">What You Did Well</h3>
                </div>
                <StaggerContainer staggerDelay={0.1}>
                  <ul className="space-y-2">
                    {summary.strengths.map((strength, index) => (
                      <StaggerItem key={index}>
                        <li className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                          <span>{strength}</span>
                        </li>
                      </StaggerItem>
                    ))}
                  </ul>
                </StaggerContainer>
              </GlassCard>
            </motion.div>

            {/* Improvements */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <GlassCard className="h-full">
                <div className="mb-4 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100">
                    <Target className="h-4 w-4 text-amber-600" />
                  </div>
                  <h3 className="font-semibold">Areas to Improve</h3>
                </div>
                <StaggerContainer staggerDelay={0.1}>
                  <ul className="space-y-2">
                    {summary.improvements.map((improvement, index) => (
                      <StaggerItem key={index}>
                        <li className="flex items-start gap-2 text-sm">
                          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
                          <span>{improvement}</span>
                        </li>
                      </StaggerItem>
                    ))}
                  </ul>
                </StaggerContainer>
              </GlassCard>
            </motion.div>
          </div>

          {/* Conversation Transcript */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Accordion type="single" collapsible>
              <AccordionItem value="transcript" className="border-0">
                <GlassCard padding="none" className="overflow-hidden">
                  <AccordionTrigger className="px-6 py-4 hover:bg-white/50 hover:no-underline">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      <span className="font-semibold">
                        Conversation Transcript
                      </span>
                      <Badge variant="secondary" className="ml-2">
                        {messages.length} messages
                      </Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <Separator />
                    <div className="max-h-96 space-y-3 overflow-y-auto p-4">
                      {messages
                        .filter((msg, index, self) => 
                          // Remove duplicates by checking if this is the first occurrence of this ID
                          index === self.findIndex(m => m.id === msg.id)
                        )
                        .map((message) => (
                        <ChatBubble
                          key={message.id}
                          role={message.role}
                          text={message.text}
                          timestamp={message.timestamp}
                          showTimestamp
                        />
                      ))}
                    </div>
                  </AccordionContent>
                </GlassCard>
              </AccordionItem>
            </Accordion>
          </motion.div>
        </div>

        {/* Sidebar - Score & Actions */}
        <div className="space-y-6">
          {/* Score Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <GlassCard variant="strong" className="text-center">
              <h3 className="mb-4 font-semibold">Performance Score</h3>
              <div className="mb-4 flex justify-center">
                <ScoreCircle score={summary.score} size="lg" />
              </div>
              <p className="text-sm text-muted-foreground">
                {summary.score >= 8
                  ? 'Excellent work! Keep it up!'
                  : summary.score >= 6
                    ? 'Good job! Room for improvement.'
                    : summary.score >= 4
                      ? "Keep practicing, you're getting there!"
                      : 'Focus on the feedback areas.'}
              </p>
            </GlassCard>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <GlassCard>
              <div className="space-y-3">
                <Button
                  onClick={handleNewSession}
                  className="btn-primary w-full gap-2 rounded-xl"
                >
                  <RotateCcw className="h-4 w-4" />
                  New Training Session
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleBackToDashboard}
                  className="w-full gap-2 rounded-xl"
                >
                  <Home className="h-4 w-4" />
                  Back to Dashboard
                </Button>
              </div>
            </GlassCard>
          </motion.div>

          {/* Tip Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <GlassCard variant="subtle">
              <h4 className="mb-2 font-medium">💡 Pro Tip</h4>
              <p className="text-sm text-muted-foreground">
                Practice the same scenario multiple times with different tones
                and objection combinations to master all variations.
              </p>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </Container>
  )
}
