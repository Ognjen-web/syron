import { create } from 'zustand'
import type {
  Message,
  TrainingGoal,
  ProspectPersona,
  Industry,
  ProspectTone,
  Objection,
  SessionSummary,
} from '@/types'
import {
  createSessionAPI,
  endSessionAPI,
  addMessageAPI,
  saveSummaryAPI,
} from '@/lib/api'

interface ConversationState {
  // Session configuration
  goal: TrainingGoal | null
  persona: ProspectPersona | null
  industry: Industry | null
  tone: ProspectTone | null
  objections: Objection[]

  // Conversation state
  messages: Message[]
  isTyping: boolean
  isSessionActive: boolean
  sessionStartTime: Date | null
  sessionId: string | null // Supabase session ID

  // Summary
  summary: SessionSummary | null

  // Actions - Configuration
  setGoal: (goal: TrainingGoal) => void
  setPersona: (persona: ProspectPersona) => void
  setIndustry: (industry: Industry) => void
  setTone: (tone: ProspectTone) => void
  setObjections: (objections: Objection[]) => void
  toggleObjection: (objection: Objection) => void

  // Actions - Conversation
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => Promise<void>
  setTyping: (isTyping: boolean) => void
  startSession: () => Promise<string | null> // Returns session ID
  endSession: () => Promise<void>
  setSummary: (summary: SessionSummary) => void
  saveSummaryToDB: (summary: SessionSummary) => Promise<void>

  // Actions - Reset
  resetSession: () => void
  resetConfig: () => void
  resetAll: () => void
}

const generateId = () => Math.random().toString(36).substring(2, 9)

const initialState = {
  goal: null,
  persona: null,
  industry: null,
  tone: null,
  objections: [] as Objection[],
  messages: [] as Message[],
  isTyping: false,
  isSessionActive: false,
  sessionStartTime: null,
  sessionId: null as string | null,
  summary: null,
}

export const useConversationStore = create<ConversationState>((set, get) => ({
  ...initialState,

  // Configuration actions
  setGoal: (goal) => set({ goal }),
  setPersona: (persona) => set({ persona }),
  setIndustry: (industry) => set({ industry }),
  setTone: (tone) => set({ tone }),
  setObjections: (objections) => set({ objections }),

  toggleObjection: (objection) => {
    const current = get().objections
    if (current.includes(objection)) {
      set({ objections: current.filter((o) => o !== objection) })
    } else {
      set({ objections: [...current, objection] })
    }
  },

  // Conversation actions
  addMessage: async (message) => {
    const state = get()
    
    // Prevent duplicate messages - check if last message has same text and role
    const lastMessage = state.messages[state.messages.length - 1]
    if (lastMessage && lastMessage.text === message.text && lastMessage.role === message.role) {
      console.log('Duplicate message detected, skipping:', message.text.substring(0, 50))
      return
    }
    
    // Add to local state immediately for UI responsiveness
    const newMessage: Message = {
      ...message,
      id: generateId(),
      timestamp: new Date(),
    }
    set((state) => ({
      messages: [...state.messages, newMessage],
    }))

    // Write to database if session exists
    if (state.sessionId) {
      try {
        const response = await addMessageAPI({
          session_id: state.sessionId,
          role: message.role,
          text: message.text,
        })
        
        // Update message with DB ID
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === newMessage.id
              ? {
                  ...m,
                  id: response.message.id,
                  timestamp: new Date(response.message.created_at),
                }
              : m,
          ),
        }))
      } catch (error: any) {
        // Only log error, don't throw - keep local message even if DB write fails
        console.error('Failed to save message to database:', error)
        console.error('Error message:', error?.message)
        console.error('Error details:', error)
        // Message is already in local state, so UI continues to work
        // This allows the app to work even if there are temporary DB issues
      }
    }
  },

  setTyping: (isTyping) => set({ isTyping }),

  startSession: async () => {
    const state = get()
    
    // Validate required config
    if (!state.goal || !state.persona || !state.industry || !state.tone) {
      console.error('Cannot start session: missing required configuration')
      return null
    }

    try {
      // Create session in database
      const response = await createSessionAPI({
        goal: state.goal,
        persona: state.persona,
        industry: state.industry,
        tone: state.tone,
        objections: state.objections,
      })

      const sessionId = response.session.id

      // Update local state
      set({
        isSessionActive: true,
        sessionStartTime: new Date(),
        sessionId,
        messages: [],
        summary: null,
      })

      return sessionId
    } catch (error) {
      console.error('Failed to create session:', error)
      // Still allow local session for offline mode
      set({
        isSessionActive: true,
        sessionStartTime: new Date(),
        sessionId: null,
        messages: [],
        summary: null,
      })
      return null
    }
  },

  endSession: async () => {
    const state = get()
    
    if (state.sessionId) {
      try {
        await endSessionAPI(state.sessionId)
      } catch (error) {
        console.error('Failed to end session in database:', error)
      }
    }

    set({
      isSessionActive: false,
    })
  },

  setSummary: (summary) => set({ summary }),

  saveSummaryToDB: async (summary) => {
    const state = get()
    
    if (!state.sessionId) {
      console.error('Cannot save summary: no session ID')
      return
    }

    try {
      await saveSummaryAPI({
        session_id: state.sessionId,
        score: summary.score,
        strengths: summary.strengths,
        improvements: summary.improvements,
        summary_text: summary.summary,
      })
      
      // Update local state
      set({ summary })
    } catch (error) {
      console.error('Failed to save summary to database:', error)
    }
  },

  // Reset actions
  resetSession: () =>
    set({
      messages: [],
      isTyping: false,
      isSessionActive: false,
      sessionStartTime: null,
      sessionId: null,
      summary: null,
    }),

  resetConfig: () =>
    set({
      goal: null,
      persona: null,
      industry: null,
      tone: null,
      objections: [],
    }),

  resetAll: () => set(initialState),
}))

// Selector hooks for convenience
// Using individual selectors to avoid object recreation and infinite loops
export const useSessionConfig = () => {
  const goal = useConversationStore((state) => state.goal)
  const persona = useConversationStore((state) => state.persona)
  const industry = useConversationStore((state) => state.industry)
  const tone = useConversationStore((state) => state.tone)
  const objections = useConversationStore((state) => state.objections)
  return { goal, persona, industry, tone, objections }
}

export const useMessages = () => useConversationStore((state) => state.messages)
export const useIsTyping = () => useConversationStore((state) => state.isTyping)
export const useIsSessionActive = () =>
  useConversationStore((state) => state.isSessionActive)
export const useSummary = () => useConversationStore((state) => state.summary)
