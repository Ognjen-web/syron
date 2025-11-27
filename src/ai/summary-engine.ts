import type { Message, SessionSummary } from '@/types'

interface SummaryContext {
  messages: Message[]
  goal: string | null
  persona: string | null
  objections: string[]
}

/**
 * Analyzes conversation and generates a session summary
 * LOCAL MOCK MODE: Returns instant mock analysis with no network delay
 * In production, this would call OpenAI for intelligent analysis
 */
export async function generateSessionSummary(
  context: SummaryContext,
): Promise<SessionSummary> {
  // LOCAL MOCK MODE: Return instantly, no network delay
  // await new Promise((resolve) => setTimeout(resolve, 2000))

  const { messages } = context
  const userMessages = messages.filter((m) => m.role === 'user')
  const aiMessages = messages.filter((m) => m.role === 'ai')

  // Calculate mock score based on conversation length and patterns
  const baseScore = Math.min(10, 5 + userMessages.length * 0.5)
  const randomVariance = (Math.random() - 0.5) * 2
  const score = Math.round(
    Math.max(1, Math.min(10, baseScore + randomVariance)),
  )

  // Generate strengths based on score
  const allStrengths = [
    'Good opening approach',
    'Maintained professional tone throughout',
    'Asked relevant qualifying questions',
    'Handled objections with empathy',
    'Clear and concise messaging',
    'Good use of open-ended questions',
    'Showed genuine interest in prospect needs',
    'Effective value proposition delivery',
    'Strong closing attempt',
    'Built rapport effectively',
  ]

  // Generate improvements based on score
  const allImprovements = [
    'Could be more direct with the ask',
    'Try acknowledging objections before responding',
    'Add more specific value examples',
    'Consider asking more discovery questions',
    'Work on transitioning between topics smoothly',
    'Practice handling the "send me info" objection',
    'Could show more urgency without being pushy',
    "Try mirroring the prospect's language",
    'Consider using social proof earlier',
    'Work on confident tone delivery',
  ]

  // Select random strengths and improvements based on score
  const strengthCount = Math.ceil(score / 3)
  const improvementCount = Math.ceil((10 - score) / 2.5)

  const shuffledStrengths = [...allStrengths].sort(() => Math.random() - 0.5)
  const shuffledImprovements = [...allImprovements].sort(
    () => Math.random() - 0.5,
  )

  const strengths = shuffledStrengths.slice(0, strengthCount)
  const improvements = shuffledImprovements.slice(0, improvementCount)

  // Generate summary text
  const summaryTemplates = [
    `Overall, this was a ${score >= 7 ? 'strong' : score >= 5 ? 'decent' : 'challenging'} practice session. You engaged with the prospect for ${messages.length} exchanges${score >= 7 ? ' and showed good adaptability.' : score >= 5 ? ' with room for improvement.' : '. Focus on the suggested improvements.'}`,
    `This session covered ${context.objections?.length || 0} objection type(s). ${score >= 7 ? 'Your responses showed good preparation.' : score >= 5 ? 'Consider preparing more specific rebuttals.' : 'Practice more targeted objection handling.'}`,
    `${score >= 7 ? 'Great job maintaining momentum in the conversation.' : score >= 5 ? 'The conversation had some good moments but lost momentum at times.' : 'Work on keeping the conversation moving forward.'} The key to improvement is consistent practice with varied scenarios.`,
  ]

  const summary =
    summaryTemplates[Math.floor(Math.random() * summaryTemplates.length)]

  return {
    score,
    strengths,
    improvements,
    summary,
    transcript: messages,
  }
}

/**
 * Quick analysis for real-time feedback hints
 * Returns a brief tip based on the last exchange
 */
export function getQuickTip(
  lastUserMessage: string,
  lastAiMessage: string,
): string | null {
  // Simple pattern matching for tips
  const tips: Array<{ pattern: RegExp; tip: string }> = [
    {
      pattern: /send.*info|email/i,
      tip: 'Try to uncover the real objection behind "send me info"',
    },
    {
      pattern: /not interested/i,
      tip: 'Acknowledge their position, then pivot to value',
    },
    {
      pattern: /too expensive|price|cost/i,
      tip: 'Focus on ROI rather than defending the price',
    },
    {
      pattern: /no time|busy|later/i,
      tip: 'Offer a specific, brief time commitment',
    },
  ]

  for (const { pattern, tip } of tips) {
    if (pattern.test(lastAiMessage)) {
      return tip
    }
  }

  return null
}
