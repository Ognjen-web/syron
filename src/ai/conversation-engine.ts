import type {
  Message,
  TrainingGoal,
  ProspectPersona,
  Industry,
  ProspectTone,
  Objection,
  OBJECTIONS,
  PROSPECT_PERSONAS,
  PROSPECT_TONES,
  INDUSTRIES,
} from '@/types'

interface ConversationContext {
  goal: TrainingGoal | null
  persona: ProspectPersona | null
  industry: Industry | null
  tone: ProspectTone | null
  objections: Objection[]
  messageHistory: Message[]
}

interface AIResponse {
  text: string
  role: 'ai'
}

// Placeholder responses based on conversation context
const OPENER_RESPONSES = [
  "Hi, I have about 2 minutes. What's this about?",
  "I'm in the middle of something. Make it quick.",
  'Yes? How can I help you?',
  "I don't normally take these calls, but go ahead.",
  'What company are you with?',
]

const SKEPTICAL_RESPONSES = [
  "We've heard this before. What makes you different?",
  "I've been burned by vendors promising the world before.",
  'Sounds like every other pitch I get. Why should I care?',
  'Our current solution works fine. Why would we switch?',
  'Can you prove that actually works?',
]

const OBJECTION_RESPONSES: Record<Objection, string[]> = {
  price: [
    "That's way over our budget right now.",
    "We can't justify that expense at the moment.",
    "I'd need to see serious ROI to even consider that price.",
  ],
  timing: [
    "This really isn't a good time for us.",
    "We're in the middle of Q4 planning. Call back in January.",
    'We just finished a major project. We need some breathing room.',
  ],
  'not-interested': [
    "Thanks, but we're not interested.",
    "I appreciate the call, but this isn't for us.",
    "We're good with what we have.",
  ],
  'send-info': [
    "Just email me some information and I'll take a look.",
    "Send me a one-pager and I'll review it when I have time.",
    'I prefer to review materials on my own time.',
  ],
  'decision-maker': [
    "I'm not really the person who handles this.",
    "You'd need to speak with our VP about that.",
    'This would be a decision for leadership, not me.',
  ],
  'too-busy': [
    "Look, I really don't have time for this.",
    'I have back-to-back meetings all day.',
    "Can you call me next week? I'm slammed.",
  ],
  competitor: [
    "We're already using [Competitor] and it's working fine.",
    'We signed a 2-year contract with another vendor.',
    'We evaluated your solution last year and went another direction.',
  ],
  'no-budget': [
    "There's no budget for this quarter.",
    'Finance froze all new spending.',
    "We'd have to wait until next fiscal year.",
  ],
}

const ENGAGED_RESPONSES = [
  "Okay, that's interesting. Tell me more.",
  'How would that actually work for a company like ours?',
  'What kind of results have you seen with similar companies?',
  "I'm listening. What would the next step look like?",
  "That could be worth exploring. What's the typical timeline?",
]

const CLOSING_RESPONSES = [
  'I suppose I could find 15 minutes next week.',
  'Let me check my calendar... I have Thursday at 2pm open.',
  'Alright, send me a calendar invite for Tuesday.',
  'Fine, but keep it short. What time works for you?',
]

/**
 * Generates an AI response based on the conversation context
 * LOCAL MOCK MODE: Returns instant mock responses with no network delay
 * In production, this would call OpenAI or another LLM
 */
export async function generateAIResponse(
  userMessage: string,
  context: ConversationContext,
): Promise<AIResponse> {
  // LOCAL MOCK MODE: Return instantly, no network delay
  // await new Promise((resolve) =>
  //   setTimeout(resolve, 1000 + Math.random() * 1500),
  // )

  const messageCount = context.messageHistory.length
  const { tone, objections } = context

  let responsePool: string[]

  // Determine response type based on conversation stage
  if (messageCount <= 1) {
    // Opening - prospect answers the call
    responsePool = OPENER_RESPONSES
  } else if (messageCount <= 3) {
    // Early conversation - might be skeptical or throw objection
    if (tone === 'skeptical') {
      responsePool = SKEPTICAL_RESPONSES
    } else if (objections.length > 0 && Math.random() > 0.5) {
      // Pick a random objection from selected ones
      const objection =
        objections[Math.floor(Math.random() * objections.length)]
      responsePool = OBJECTION_RESPONSES[objection]
    } else {
      responsePool = [...SKEPTICAL_RESPONSES, ...ENGAGED_RESPONSES]
    }
  } else if (messageCount <= 6) {
    // Mid conversation - objections or engagement
    if (objections.length > 0 && Math.random() > 0.3) {
      const objection =
        objections[Math.floor(Math.random() * objections.length)]
      responsePool = OBJECTION_RESPONSES[objection]
    } else {
      responsePool = ENGAGED_RESPONSES
    }
  } else {
    // Late conversation - moving toward close
    if (Math.random() > 0.4) {
      responsePool = CLOSING_RESPONSES
    } else {
      responsePool = ENGAGED_RESPONSES
    }
  }

  // Select random response from pool
  const text = responsePool[Math.floor(Math.random() * responsePool.length)]

  return {
    text,
    role: 'ai',
  }
}

/**
 * Generates the initial AI message to start the roleplay
 */
export async function generateOpeningMessage(
  context: ConversationContext,
): Promise<AIResponse> {
  // LOCAL MOCK MODE: Return instantly, no network delay
  // await new Promise((resolve) => setTimeout(resolve, 800))

  const { persona, tone } = context

  let text: string

  if (tone === 'busy') {
    text = 'Yes? I only have a minute. What is this about?'
  } else if (tone === 'skeptical') {
    text = 'Hello? Who is this and how did you get my number?'
  } else if (tone === 'direct') {
    text = 'This is speaking. What do you need?'
  } else if (tone === 'friendly') {
    text = 'Hi there! What can I do for you today?'
  } else {
    text = "Hello, you've reached my line. How can I help you?"
  }

  return {
    text,
    role: 'ai',
  }
}
