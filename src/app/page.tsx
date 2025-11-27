'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import {
  AnimatedBackground,
  Container,
  GlassCard,
  SectionTitle,
} from '@/components'
import { useUser } from '@/hooks/useUser'
import {
  ArrowRight,
  Target,
  MessageSquare,
  TrendingUp,
  Zap,
  Shield,
  Clock,
  Users,
  Sparkles,
  LogIn,
} from 'lucide-react'

const steps = [
  {
    icon: Target,
    title: 'Set Your Goal',
    description:
      'Choose what you want to practice—booking meetings, handling objections, or discovery calls.',
  },
  {
    icon: MessageSquare,
    title: 'Role-Play Live',
    description:
      'Engage in realistic conversations with an AI prospect that responds dynamically.',
  },
  {
    icon: TrendingUp,
    title: 'Get Instant Feedback',
    description:
      'Receive detailed analysis, scores, and actionable tips to improve your skills.',
  },
]

const benefits = [
  {
    icon: Zap,
    title: 'Practice Anytime',
    description: 'Train on your schedule without needing a partner or coach.',
  },
  {
    icon: Shield,
    title: 'Safe Environment',
    description:
      'Make mistakes and learn without the pressure of real prospects.',
  },
  {
    icon: Clock,
    title: 'Instant Feedback',
    description: 'Get immediate insights instead of waiting for call reviews.',
  },
  {
    icon: Users,
    title: 'Varied Scenarios',
    description:
      'Practice with different personas, industries, and objection types.',
  },
]

export default function LandingPage() {
  const { user } = useUser()

  return (
    <div className="relative min-h-screen overflow-hidden">
      <AnimatedBackground />

      {/* Navigation */}
      <nav className="relative z-10 py-6">
        <Container>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-semibold">Syron</span>
            </div>
            {user ? (
              <Link href="/dashboard">
                <Button variant="ghost" className="rounded-xl">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <div className="flex gap-2">
                <Link href="/auth/login">
                  <Button variant="ghost" className="rounded-xl">
                    Login
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button className="rounded-xl">Sign Up</Button>
                </Link>
              </div>
            )}
          </div>
        </Container>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 py-20 md:py-32">
        <Container size="md">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <GlassCard variant="strong" className="p-8 md:p-12">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
                  <span className="text-gradient">AI Appointment Setter</span>
                  <br />
                  <span className="text-foreground">Role-Play Trainer</span>
                </h1>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground md:text-xl"
              >
                Practice real conversations. Improve instantly.
                <br />
                Train with AI that responds like actual prospects.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
                className="mt-8 flex flex-col justify-center gap-4 sm:flex-row"
              >
                <Link href={user ? '/train' : '/auth/login'}>
                  <Button className="btn-primary w-full rounded-2xl px-8 py-6 text-lg sm:w-auto">
                    {user ? (
                      <>
                        Start Training
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    ) : (
                      <>
                        Get Started
                        <LogIn className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>
                </Link>
                {user ? (
                  <Link href="/dashboard">
                    <Button
                      variant="ghost"
                      className="btn-glass w-full rounded-2xl px-8 py-6 text-lg sm:w-auto"
                    >
                      View Dashboard
                    </Button>
                  </Link>
                ) : (
                  <Link href="/auth/signup">
                    <Button
                      variant="ghost"
                      className="btn-glass w-full rounded-2xl px-8 py-6 text-lg sm:w-auto"
                    >
                      Sign Up
                    </Button>
                  </Link>
                )}
              </motion.div>
            </GlassCard>
          </motion.div>
        </Container>
      </section>

      {/* How It Works Section */}
      <section className="relative z-10 py-20">
        <Container>
          <SectionTitle
            title="How It Works"
            subtitle="Get better at setting appointments in three simple steps"
          />

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <GlassCard hover className="h-full text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/10 to-purple-500/10">
                    <step.icon className="h-7 w-7 text-blue-600" />
                  </div>
                  <div className="mb-2 text-sm font-medium text-blue-600">
                    Step {index + 1}
                  </div>
                  <h3 className="mb-2 text-xl font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* Benefits Section */}
      <section className="relative z-10 py-20">
        <Container>
          <SectionTitle
            title="Why It Matters"
            subtitle="The advantages of AI-powered sales training"
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <GlassCard variant="subtle" hover className="h-full">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10">
                    <benefit.icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold">
                    {benefit.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {benefit.description}
                  </p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-20">
        <Container size="sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <GlassCard variant="strong" className="p-8 text-center md:p-12">
              <h2 className="mb-4 text-2xl font-bold md:text-3xl">
                Ready to Level Up Your Skills?
              </h2>
              <p className="mx-auto mb-6 max-w-md text-muted-foreground">
                Start practicing now and see immediate improvement in your
                appointment setting ability.
              </p>
              <Link href={user ? '/train' : '/auth/login'}>
                <Button className="btn-primary rounded-2xl px-8 py-6 text-lg">
                  {user ? (
                    <>
                      Start Your First Session
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </>
                  ) : (
                    <>
                      Get Started
                      <LogIn className="ml-2 h-5 w-5" />
                    </>
                  )}
                </Button>
              </Link>
            </GlassCard>
          </motion.div>
        </Container>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/20 py-8">
        <Container>
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="font-medium">Syron</span>
            </div>
            <p className="text-sm text-muted-foreground">
              AI-Powered Appointment Setter Training Platform
            </p>
          </div>
        </Container>
      </footer>
    </div>
  )
}
