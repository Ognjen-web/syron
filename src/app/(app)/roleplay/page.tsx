'use client'

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Container,
  GlassCard,
  ChatBubble,
  TypingIndicator,
  MessageInputBar,
  PageLoader,
} from '@/components'
import {
  Target,
  User,
  AlertTriangle,
  Clock,
  Sparkles,
  XCircle,
} from 'lucide-react'
import {
  useConversationStore,
  useMessages,
  useIsTyping,
  useIsSessionActive,
} from '@/state/useConversationStore'
import {
  TRAINING_GOALS,
  PROSPECT_PERSONAS,
  INDUSTRIES,
  PROSPECT_TONES,
  OBJECTIONS,
  QUICK_START_TEMPLATES,
  type Objection,
} from '@/types'
import {
  generateAIResponse,
  generateOpeningMessage,
} from '@/ai/conversation-engine'
import { cn } from '@/lib/utils'

// Main roleplay content component
function RoleplayContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const templateId = searchParams.get('template')
  const scrollAreaRef = useRef<React.ElementRef<typeof ScrollArea>>(null)
  const [sessionDuration, setSessionDuration] = useState(0)

  const messages = useMessages()
  const isTyping = useIsTyping()
  const isSessionActive = useIsSessionActive()
  // Use individual selectors to avoid object recreation
  const goal = useConversationStore((state) => state.goal)
  const persona = useConversationStore((state) => state.persona)
  const industry = useConversationStore((state) => state.industry)
  const tone = useConversationStore((state) => state.tone)
  const objections = useConversationStore((state) => state.objections)

  const {
    addMessage,
    setTyping,
    startSession,
    endSession,
    setGoal,
    setPersona,
    setIndustry,
    setTone,
    setObjections,
  } = useConversationStore()

  // Load template if provided
  useEffect(() => {
    if (templateId) {
      let isMounted = true
      let isLoading = false
      
      const loadTemplate = async () => {
        // Prevent duplicate calls
        if (isLoading) {
          console.log('Template loading already in progress, skipping...')
          return
        }
        
        isLoading = true
        const template = QUICK_START_TEMPLATES.find((t) => t.id === templateId)
        if (template && isMounted) {
          if (template.config.goal) setGoal(template.config.goal)
          if (template.config.persona) setPersona(template.config.persona)
          if (template.config.industry) setIndustry(template.config.industry)
          if (template.config.tone) setTone(template.config.tone)
          if (template.config.objections)
            setObjections(template.config.objections)
          await startSession()
        }
        isLoading = false
      }
      
      loadTemplate()
      
      return () => {
        isMounted = false
      }
    }
  }, [templateId, setGoal, setPersona, setIndustry, setTone, setObjections, startSession])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    // Use setTimeout to avoid infinite loops and ensure DOM is ready
    const timeoutId = setTimeout(() => {
      if (scrollAreaRef.current) {
        // Find the viewport element inside ScrollArea
        // Try multiple selectors for compatibility
        const viewport =
          (scrollAreaRef.current.querySelector(
            '[data-radix-scroll-area-viewport]',
          ) as HTMLElement) ||
          (scrollAreaRef.current.querySelector(
            '.rt-ScrollAreaViewport',
          ) as HTMLElement) ||
          (scrollAreaRef.current.firstElementChild?.firstElementChild as HTMLElement)

        if (viewport && viewport.scrollHeight > viewport.clientHeight) {
          // Use scrollTo to avoid triggering re-renders
          viewport.scrollTo({
            top: viewport.scrollHeight,
            behavior: 'auto',
          })
        }
      }
    }, 50)

    return () => clearTimeout(timeoutId)
  }, [messages.length, isTyping])

  // Session timer
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isSessionActive) {
      interval = setInterval(() => {
        setSessionDuration((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isSessionActive])

  // Generate opening message when session starts
  useEffect(() => {
    if (isSessionActive && messages.length === 0) {
      let isMounted = true
      const initSession = async () => {
        setTyping(true)
        const opening = await generateOpeningMessage({
          goal,
          persona,
          industry,
          tone,
          objections,
          messageHistory: [],
        })
        setTyping(false)
        // Only add message if component is still mounted and no messages were added
        if (isMounted && useConversationStore.getState().messages.length === 0) {
          await addMessage(opening)
        }
      }
      initSession()
      
      return () => {
        isMounted = false
      }
    }
  }, [isSessionActive, messages.length, goal, persona, industry, tone, objections, addMessage, setTyping])

  // Handle sending a message
  const handleSend = useCallback(
    async (text: string) => {
      // Add user message
      await addMessage({ role: 'user', text })

      // Get current messages for context
      const currentMessages = useConversationStore.getState().messages

      // Generate AI response
      setTyping(true)
      const response = await generateAIResponse(text, {
        goal,
        persona,
        industry,
        tone,
        objections,
        messageHistory: [
          ...currentMessages,
          { id: '', role: 'user', text, timestamp: new Date() },
        ],
      })
      setTyping(false)
      await addMessage(response)
    },
    [addMessage, setTyping, goal, persona, industry, tone, objections]
  )

  // Handle regenerating last AI response
  const handleRegenerate = useCallback(async () => {
    // Get current messages
    const currentMessages = useConversationStore.getState().messages
    
    // Find last user message
    const lastUserMessage = [...currentMessages]
      .reverse()
      .find((m) => m.role === 'user')
    if (!lastUserMessage) return

    setTyping(true)
    const response = await generateAIResponse(lastUserMessage.text, {
      goal,
      persona,
      industry,
      tone,
      objections,
      messageHistory: currentMessages.slice(0, -1), // Exclude last AI response
    })
    setTyping(false)
    addMessage(response)
  }, [addMessage, setTyping, goal, persona, industry, tone, objections])

  // Handle ending session
  const handleEndSession = useCallback(async () => {
    await endSession()
    router.push('/summary')
  }, [endSession, router])

  // Format duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // Memoize messages content to prevent ScrollArea re-renders
  const messagesContent = useMemo(
    () => (
      <div className="space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <ChatBubble
              key={message.id}
              role={message.role}
              text={message.text}
              timestamp={message.timestamp}
              showTimestamp
            />
          ))}

          {isTyping && <TypingIndicator />}
        </AnimatePresence>

        {messages.length === 0 && !isTyping && (
          <div className="py-12 text-center text-muted-foreground">
            <p>Starting conversation...</p>
          </div>
        )}
      </div>
    ),
    [messages, isTyping],
  )

  // Redirect if no session config
  if (!isSessionActive && !goal && !templateId) {
    return (
      <Container size="md">
        <GlassCard className="py-12 text-center">
          <XCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <h2 className="mb-2 text-xl font-semibold">No Active Session</h2>
          <p className="mb-6 text-muted-foreground">
            You need to configure a training session before starting a role-play.
          </p>
          <Button
            onClick={() => router.push('/train')}
            className="btn-primary rounded-xl"
          >
            Create Training Session
          </Button>
        </GlassCard>
      </Container>
    )
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-80px)] max-w-7xl flex-col gap-4 px-4 lg:flex-row">
      {/* Sidebar - Session Info */}
      <motion.aside
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex-shrink-0 lg:w-72"
      >
        <GlassCard className="h-full lg:h-auto">
          <div className="space-y-4">
            {/* Session Timer */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Session Time</span>
              <Badge variant="secondary" className="font-mono">
                <Clock className="mr-1 h-3 w-3" />
                {formatDuration(sessionDuration)}
              </Badge>
            </div>

            {/* Goal */}
            {goal && (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Target className="h-4 w-4" />
                  <span>Goal</span>
                </div>
                <p className="font-medium">
                  {TRAINING_GOALS[goal]?.label || goal}
                </p>
              </div>
            )}

            {/* Persona */}
            {persona && (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>Prospect</span>
                </div>
                <p className="font-medium">
                  {PROSPECT_PERSONAS[persona]?.label || persona}
                  {industry && (
                    <span className="font-normal text-muted-foreground">
                      {' '}
                      in {INDUSTRIES[industry]?.label}
                    </span>
                  )}
                </p>
                {tone && (
                  <Badge variant="outline" className="text-xs">
                    {PROSPECT_TONES[tone]?.label} tone
                  </Badge>
                )}
              </div>
            )}

            {/* Objections */}
            {objections.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Objections</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {objections.map((obj) => (
                    <Badge key={obj} variant="secondary" className="text-xs">
                      {OBJECTIONS[obj as Objection]?.label || obj}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* End Session Button */}
            <Button
              variant="ghost"
              onClick={handleEndSession}
              className="w-full rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              End Session & Get Summary
            </Button>
          </div>
        </GlassCard>
      </motion.aside>

      {/* Main Chat Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex min-h-0 flex-1 flex-col"
      >
        <GlassCard
          variant="strong"
          padding="none"
          className="flex flex-1 flex-col overflow-hidden"
        >
          {/* Chat Header */}
          <div className="flex items-center gap-3 border-b border-white/20 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-medium">AI Prospect</p>
              <p className="text-xs text-muted-foreground">
                {persona
                  ? PROSPECT_PERSONAS[persona]?.label
                  : 'Ready to role-play'}
              </p>
            </div>
            <div className="ml-auto">
              <Badge
                variant="outline"
                className={cn(
                  'text-xs',
                  isTyping ? 'border-yellow-200 bg-yellow-50 text-yellow-700' : ''
                )}
              >
                {isTyping ? 'Typing...' : 'Online'}
              </Badge>
            </div>
          </div>

          {/* Messages */}
          <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
            {messagesContent}
          </ScrollArea>

          {/* Input Bar */}
          <div className="border-t border-white/20 p-4">
            <MessageInputBar
              onSend={handleSend}
              onRegenerate={messages.length > 1 ? handleRegenerate : undefined}
              onEndSession={handleEndSession}
              disabled={isTyping}
              placeholder="Type your response..."
              showRegenerate={messages.length > 1}
            />
          </div>
        </GlassCard>
      </motion.div>
    </div>
  )
}

// Loading fallback for Suspense
function RoleplayLoading() {
  return (
    <Container size="md">
      <GlassCard className="py-16">
        <PageLoader message="Loading role-play session..." />
      </GlassCard>
    </Container>
  )
}

// Page component with Suspense boundary
export default function RoleplayPage() {
  return (
    <Suspense fallback={<RoleplayLoading />}>
      <RoleplayContent />
    </Suspense>
  )
}
