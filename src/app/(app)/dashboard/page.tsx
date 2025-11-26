'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Container,
  GlassCard,
  PageHeader,
  SectionTitle,
  StaggerContainer,
  StaggerItem,
} from '@/components'
import {
  Plus,
  Play,
  Clock,
  Trophy,
  TrendingUp,
  Calendar,
  ArrowRight,
  Phone,
  CheckCircle2,
  DollarSign,
  CalendarCheck,
} from 'lucide-react'
import { QUICK_START_TEMPLATES } from '@/types'

// Mock data for recent sessions
const recentSessions = [
  {
    id: '1',
    date: '2024-01-15',
    goal: 'Book a Meeting',
    persona: 'CEO',
    score: 8,
    duration: '5:32',
  },
  {
    id: '2',
    date: '2024-01-14',
    goal: 'Handle Objections',
    persona: 'Sales Director',
    score: 6,
    duration: '4:15',
  },
  {
    id: '3',
    date: '2024-01-13',
    goal: 'Discovery Call',
    persona: 'Head of Marketing',
    score: 7,
    duration: '6:48',
  },
]

// Mock progress stats
const progressStats = [
  { label: 'Sessions Completed', value: '12', icon: Trophy },
  { label: 'Average Score', value: '7.2', icon: TrendingUp },
  { label: 'Time Practiced', value: '2h 15m', icon: Clock },
]

const templateIcons: Record<string, React.ElementType> = {
  'cold-call': Phone,
  'demo-confirm': CheckCircle2,
  'pricing-objection': DollarSign,
  'meeting-scheduling': CalendarCheck,
}

export default function DashboardPage() {
  return (
    <Container>
      <PageHeader
        title="Dashboard"
        subtitle="Track your progress and start new training sessions"
        className="mb-8"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content - 2 columns */}
        <div className="space-y-6 lg:col-span-2">
          {/* Start New Session Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <GlassCard variant="strong" className="relative overflow-hidden">
              <div className="absolute right-0 top-0 h-64 w-64 -translate-y-1/2 translate-x-1/2 rounded-full bg-gradient-to-br from-blue-500/10 to-purple-500/10 blur-3xl" />

              <div className="relative">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="mb-2 text-2xl font-semibold">
                      Start New Training Session
                    </h2>
                    <p className="max-w-md text-muted-foreground">
                      Create a custom scenario or choose from quick-start
                      templates to begin practicing.
                    </p>
                  </div>
                  <Link href="/train">
                    <Button className="btn-primary gap-2 rounded-xl">
                      <Plus className="h-4 w-4" />
                      New Session
                    </Button>
                  </Link>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* Quick Start Templates */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <SectionTitle
              title="Quick Start Templates"
              subtitle="Jump into common training scenarios"
              align="left"
              className="mb-4"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              {QUICK_START_TEMPLATES.map((template, index) => {
                const IconComponent = templateIcons[template.id] || Play
                return (
                  <motion.div
                    key={template.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.2 + index * 0.1 }}
                  >
                    <Link href={`/roleplay?template=${template.id}`}>
                      <GlassCard
                        hover
                        padding="md"
                        className="group h-full cursor-pointer"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10">
                            <IconComponent className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-medium text-foreground transition-colors group-hover:text-blue-600">
                              {template.name}
                            </h3>
                            <p className="mt-0.5 text-sm text-muted-foreground">
                              {template.description}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                        </div>
                      </GlassCard>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>

          {/* Recent Sessions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <SectionTitle
              title="Recent Sessions"
              subtitle="Review your past training"
              align="left"
              className="mb-4"
            />

            <GlassCard padding="none">
              <div className="divide-y divide-border">
                {recentSessions.map((session, index) => (
                  <motion.div
                    key={session.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.3 + index * 0.1 }}
                    className="cursor-pointer p-4 transition-colors hover:bg-white/50"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                            session.score >= 7
                              ? 'bg-green-100 text-green-700'
                              : session.score >= 5
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {session.score}
                        </div>
                        <div>
                          <p className="font-medium">{session.goal}</p>
                          <p className="text-sm text-muted-foreground">
                            {session.persona} • {session.duration}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        {new Date(session.date).toLocaleDateString()}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {recentSessions.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                  <p>No sessions yet. Start your first training!</p>
                </div>
              )}
            </GlassCard>
          </motion.div>
        </div>

        {/* Sidebar - 1 column */}
        <div className="space-y-6">
          {/* Progress Stats */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <SectionTitle title="Your Progress" align="left" className="mb-4" />

            <GlassCard>
              <StaggerContainer staggerDelay={0.1} className="space-y-4">
                {progressStats.map((stat) => (
                  <StaggerItem key={stat.label}>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10">
                        <stat.icon className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-2xl font-semibold">{stat.value}</p>
                        <p className="text-sm text-muted-foreground">
                          {stat.label}
                        </p>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerContainer>

              <Separator className="my-4" />

              <div className="text-center">
                <Badge variant="secondary" className="rounded-full">
                  🔥 Keep up the practice!
                </Badge>
              </div>
            </GlassCard>
          </motion.div>

          {/* Tips Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <GlassCard variant="subtle">
              <h3 className="mb-2 font-semibold">💡 Pro Tip</h3>
              <p className="text-sm text-muted-foreground">
                Practice different objection types regularly. Mastering pricing
                objections alone can increase your booking rate by 40%.
              </p>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </Container>
  )
}
