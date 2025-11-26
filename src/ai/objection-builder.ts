import type { Objection, ProspectTone, ProspectPersona } from '@/types'

/**
 * Objection templates and variations
 * In production, these would be dynamically generated or enhanced by AI
 */
export const OBJECTION_TEMPLATES: Record<
  Objection,
  {
    variations: string[]
    followUps: string[]
    hints: string[]
  }
> = {
  price: {
    variations: [
      "That's way more than we budgeted for.",
      'Your competitor is 30% cheaper.',
      "We can't justify that ROI.",
      "That's a lot to spend without guaranteed results.",
      "I'd need to see numbers that prove that investment.",
    ],
    followUps: [
      "Even with a discount, I'm not sure.",
      "What's the cheapest option you have?",
      'Can we start with a pilot program?',
    ],
    hints: [
      'Focus on value and ROI, not price',
      'Ask about the cost of their current problem',
      'Break down the investment over time',
    ],
  },
  timing: {
    variations: [
      "We're in the middle of our busiest quarter.",
      'We just went through a restructure.',
      "Our budget cycle doesn't start until Q2.",
      'We need to finish current projects first.',
      'Call me back in 6 months.',
    ],
    followUps: [
      "Nothing's going to change by then.",
      "I really can't commit to anything right now.",
      'Fine, but I can only give you 5 minutes.',
    ],
    hints: [
      'Acknowledge their situation first',
      'Find out what would need to change',
      'Offer a no-commitment discovery call',
    ],
  },
  'not-interested': {
    variations: [
      "We're happy with how things are.",
      "This isn't a priority for us.",
      "I don't see how this applies to us.",
      "We've tried something similar before.",
      'Thanks, but no thanks.',
    ],
    followUps: [
      "I said I'm not interested.",
      "What part of 'no' don't you understand?",
      'Look, I need to go.',
    ],
    hints: [
      'Uncover the reason behind the objection',
      'Ask what would make it interesting',
      'Share a relevant success story',
    ],
  },
  'send-info': {
    variations: [
      'Just send me something to review.',
      "Email me your deck and I'll look at it.",
      'I prefer to read about it first.',
      'Drop me a link to your website.',
      'Put together a proposal and send it over.',
    ],
    followUps: [
      "I'll reach out if I have questions.",
      "I'll share it with my team.",
      'I review vendor emails on Fridays.',
    ],
    hints: [
      'This often means "go away politely"',
      'Try: "Happy to, but what specifically interests you?"',
      'Offer to walk them through it live',
    ],
  },
  'decision-maker': {
    variations: [
      "I'm not the one who makes these decisions.",
      "You'd need to talk to my boss about this.",
      'This is above my pay grade.',
      "I'm just gathering information.",
      'The decision happens at the executive level.',
    ],
    followUps: [
      'I can pass your info along.',
      "They're really hard to reach.",
      "I'd need to get approval before introducing you.",
    ],
    hints: [
      'Find out who the decision maker is',
      'Understand their evaluation process',
      'Offer to help them make the internal case',
    ],
  },
  'too-busy': {
    variations: [
      "I'm running between meetings all day.",
      'Can you call me next month?',
      "I really don't have bandwidth for this.",
      "This isn't my top priority right now.",
      "I'm putting out fires all week.",
    ],
    followUps: [
      'Every week is like this.',
      "I don't know when things will calm down.",
      'Just keep it really short.',
    ],
    hints: [
      'Respect their time, be concise',
      'Offer a very specific short meeting',
      'Ask when would be better',
    ],
  },
  competitor: {
    variations: [
      "We're locked into a contract with [Competitor].",
      "We've been using [Competitor] for years.",
      'We evaluated you before and chose [Competitor].',
      'What makes you better than [Competitor]?',
      'Our team is trained on [Competitor].',
    ],
    followUps: [
      "There's too much switching cost.",
      "I'd need a compelling reason to change.",
      "Show me something they can't do.",
    ],
    hints: [
      "Don't badmouth competitors",
      'Focus on unique differentiators',
      'Ask about pain points with current solution',
    ],
  },
  'no-budget': {
    variations: [
      "There's literally no money for this.",
      "Budget's frozen until next year.",
      'We had to cut all discretionary spending.',
      'This would need to come from a different department.',
      "We're in cost-cutting mode right now.",
    ],
    followUps: [
      "Even if I wanted to, there's no path to funding this.",
      'Maybe next fiscal year.',
      'Is there a free version I can try?',
    ],
    hints: [
      'Explore if this could save money elsewhere',
      'Ask about emergency budget for critical needs',
      'Offer flexible payment options',
    ],
  },
}

/**
 * Get objection variations based on persona and tone
 */
export function getObjectionVariation(
  objection: Objection,
  persona?: ProspectPersona | null,
  tone?: ProspectTone | null,
): string {
  const template = OBJECTION_TEMPLATES[objection]
  const variations = template.variations

  // Simple random selection for now
  // In production, this would be smarter based on persona/tone
  return variations[Math.floor(Math.random() * variations.length)]
}

/**
 * Get coaching hint for an objection
 */
export function getObjectionHint(objection: Objection): string {
  const template = OBJECTION_TEMPLATES[objection]
  return template.hints[Math.floor(Math.random() * template.hints.length)]
}

/**
 * Get follow-up objection for persistence training
 */
export function getFollowUpObjection(objection: Objection): string {
  const template = OBJECTION_TEMPLATES[objection]
  return template.followUps[
    Math.floor(Math.random() * template.followUps.length)
  ]
}

/**
 * Suggest objections based on training goal
 */
export function suggestObjections(goal: string): Objection[] {
  const suggestions: Record<string, Objection[]> = {
    'book-meeting': ['too-busy', 'timing', 'send-info', 'not-interested'],
    'handle-objections': ['price', 'competitor', 'no-budget', 'decision-maker'],
    'improve-tonality': [
      'skeptical' as Objection,
      'not-interested',
      'too-busy',
    ],
    'discovery-call': ['send-info', 'decision-maker', 'timing'],
  }

  return suggestions[goal] || ['price', 'timing', 'not-interested']
}
