// Training Goals
export type TrainingGoal =
  | 'book-meeting'
  | 'handle-objections'
  | 'improve-tonality'
  | 'discovery-call'

export const TRAINING_GOALS: Record<
  TrainingGoal,
  { label: string; description: string; icon: string }
> = {
  'book-meeting': {
    label: 'Book a Meeting',
    description: 'Practice closing for calendar time',
    icon: '📅',
  },
  'handle-objections': {
    label: 'Handle Objections',
    description: 'Master common pushback scenarios',
    icon: '🛡️',
  },
  'improve-tonality': {
    label: 'Improve Tonality',
    description: 'Work on voice and communication style',
    icon: '🎯',
  },
  'discovery-call': {
    label: 'Discovery Call',
    description: 'Qualify prospects effectively',
    icon: '🔍',
  },
}

// Prospect Personas
export type ProspectPersona =
  | 'ceo'
  | 'founder'
  | 'head-of-marketing'
  | 'sales-director'
  | 'operations-manager'
  | 'it-manager'

export const PROSPECT_PERSONAS: Record<
  ProspectPersona,
  { label: string; description: string }
> = {
  ceo: {
    label: 'CEO',
    description: 'High-level decision maker, time-pressed',
  },
  founder: {
    label: 'Founder',
    description: 'Visionary, cost-conscious, hands-on',
  },
  'head-of-marketing': {
    label: 'Head of Marketing',
    description: 'ROI-focused, metrics-driven',
  },
  'sales-director': {
    label: 'Sales Director',
    description: 'Results-oriented, competitive',
  },
  'operations-manager': {
    label: 'Operations Manager',
    description: 'Process-focused, risk-averse',
  },
  'it-manager': {
    label: 'IT Manager',
    description: 'Technical, security-conscious',
  },
}

// Industries
export type Industry =
  | 'saas'
  | 'ecommerce'
  | 'healthcare'
  | 'finance'
  | 'real-estate'
  | 'manufacturing'
  | 'consulting'
  | 'education'

export const INDUSTRIES: Record<Industry, { label: string }> = {
  saas: { label: 'SaaS / Technology' },
  ecommerce: { label: 'E-commerce / Retail' },
  healthcare: { label: 'Healthcare' },
  finance: { label: 'Finance / Banking' },
  'real-estate': { label: 'Real Estate' },
  manufacturing: { label: 'Manufacturing' },
  consulting: { label: 'Consulting / Services' },
  education: { label: 'Education' },
}

// Tones
export type ProspectTone =
  | 'direct'
  | 'friendly'
  | 'skeptical'
  | 'busy'
  | 'analytical'

export const PROSPECT_TONES: Record<
  ProspectTone,
  { label: string; description: string }
> = {
  direct: {
    label: 'Direct',
    description: 'Straight to the point, no fluff',
  },
  friendly: {
    label: 'Friendly',
    description: 'Warm and conversational',
  },
  skeptical: {
    label: 'Skeptical',
    description: 'Questioning and cautious',
  },
  busy: {
    label: 'Busy',
    description: 'Short on time, impatient',
  },
  analytical: {
    label: 'Analytical',
    description: 'Data-driven, needs proof',
  },
}

// Objections
export type Objection =
  | 'price'
  | 'timing'
  | 'not-interested'
  | 'send-info'
  | 'decision-maker'
  | 'too-busy'
  | 'competitor'
  | 'no-budget'

export const OBJECTIONS: Record<Objection, { label: string; example: string }> =
  {
    price: {
      label: 'Price / Cost',
      example: "It's too expensive for us right now.",
    },
    timing: {
      label: 'Bad Timing',
      example: "This isn't a good time for us.",
    },
    'not-interested': {
      label: 'Not Interested',
      example: "I'm not interested, thanks.",
    },
    'send-info': {
      label: 'Send Me Info',
      example: 'Just send me some information.',
    },
    'decision-maker': {
      label: 'Not the Decision Maker',
      example: "I'm not the right person for this.",
    },
    'too-busy': {
      label: 'Too Busy',
      example: "I don't have time for this.",
    },
    competitor: {
      label: 'Using Competitor',
      example: "We're already using another solution.",
    },
    'no-budget': {
      label: 'No Budget',
      example: "We don't have budget allocated for this.",
    },
  }

// Message Types
export interface Message {
  id: string
  role: 'user' | 'ai'
  text: string
  timestamp: Date
}

// Session Types
export interface SessionConfig {
  goal: TrainingGoal | null
  persona: ProspectPersona | null
  industry: Industry | null
  tone: ProspectTone | null
  objections: Objection[]
}

export interface SessionSummary {
  score: number
  strengths: string[]
  improvements: string[]
  summary: string
  transcript: Message[]
}

// Quick Start Templates
export interface QuickStartTemplate {
  id: string
  name: string
  description: string
  icon: string
  config: SessionConfig
}

export const QUICK_START_TEMPLATES: QuickStartTemplate[] = [
  {
    id: 'cold-call',
    name: 'Cold Call Opener',
    description: 'Practice your opening pitch',
    icon: '📞',
    config: {
      goal: 'book-meeting',
      persona: 'sales-director',
      industry: 'saas',
      tone: 'busy',
      objections: ['not-interested', 'too-busy'],
    },
  },
  {
    id: 'demo-confirm',
    name: 'Demo Confirmation',
    description: 'Confirm and set expectations',
    icon: '✅',
    config: {
      goal: 'book-meeting',
      persona: 'head-of-marketing',
      industry: 'ecommerce',
      tone: 'friendly',
      objections: ['timing', 'send-info'],
    },
  },
  {
    id: 'pricing-objection',
    name: 'Pricing Objection',
    description: 'Handle cost concerns',
    icon: '💰',
    config: {
      goal: 'handle-objections',
      persona: 'founder',
      industry: 'saas',
      tone: 'skeptical',
      objections: ['price', 'no-budget', 'competitor'],
    },
  },
  {
    id: 'meeting-scheduling',
    name: 'Meeting Scheduling',
    description: 'Get time on the calendar',
    icon: '📅',
    config: {
      goal: 'book-meeting',
      persona: 'ceo',
      industry: 'consulting',
      tone: 'direct',
      objections: ['too-busy', 'timing', 'decision-maker'],
    },
  },
]
