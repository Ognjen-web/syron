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
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void
  setTyping: (isTyping: boolean) => void
  startSession: () => void
  endSession: () => void
  setSummary: (summary: SessionSummary) => void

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
  addMessage: (message) => {
    const newMessage: Message = {
      ...message,
      id: generateId(),
      timestamp: new Date(),
    }
    set((state) => ({
      messages: [...state.messages, newMessage],
    }))
  },

  setTyping: (isTyping) => set({ isTyping }),

  startSession: () =>
    set({
      isSessionActive: true,
      sessionStartTime: new Date(),
      messages: [],
      summary: null,
    }),

  endSession: () =>
    set({
      isSessionActive: false,
    }),

  setSummary: (summary) => set({ summary }),

  // Reset actions
  resetSession: () =>
    set({
      messages: [],
      isTyping: false,
      isSessionActive: false,
      sessionStartTime: null,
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
export const useSessionConfig = () =>
  useConversationStore((state) => ({
    goal: state.goal,
    persona: state.persona,
    industry: state.industry,
    tone: state.tone,
    objections: state.objections,
  }))

export const useMessages = () => useConversationStore((state) => state.messages)
export const useIsTyping = () => useConversationStore((state) => state.isTyping)
export const useIsSessionActive = () =>
  useConversationStore((state) => state.isSessionActive)
export const useSummary = () => useConversationStore((state) => state.summary)
