'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Container, GlassCard, PageHeader, Stepper } from '@/components'
import { ArrowLeft, ArrowRight, Play, Check } from 'lucide-react'
import {
  TRAINING_GOALS,
  PROSPECT_PERSONAS,
  INDUSTRIES,
  PROSPECT_TONES,
  OBJECTIONS,
  type TrainingGoal,
  type ProspectPersona,
  type Industry,
  type ProspectTone,
  type Objection,
} from '@/types'
import { useConversationStore } from '@/state/useConversationStore'
import { cn } from '@/lib/utils'

const steps = [
  { id: 1, label: 'Training Goal' },
  { id: 2, label: 'Prospect Persona' },
  { id: 3, label: 'Objection Pack' },
]

export default function TrainPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)

  // Local state for the wizard
  const [selectedGoal, setSelectedGoal] = useState<TrainingGoal | null>(null)
  const [selectedPersona, setSelectedPersona] =
    useState<ProspectPersona | null>(null)
  const [selectedIndustry, setSelectedIndustry] = useState<Industry | null>(
    null,
  )
  const [selectedTone, setSelectedTone] = useState<ProspectTone | null>(null)
  const [selectedObjections, setSelectedObjections] = useState<Objection[]>([])

  // Zustand store actions
  const {
    setGoal,
    setPersona,
    setIndustry,
    setTone,
    setObjections,
    startSession,
  } = useConversationStore()

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return selectedGoal !== null
      case 2:
        return (
          selectedPersona !== null &&
          selectedIndustry !== null &&
          selectedTone !== null
        )
      case 3:
        return selectedObjections.length > 0
      default:
        return false
    }
  }

  const handleNext = async () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1)
    } else {
      // Save to store and start session
      if (selectedGoal) setGoal(selectedGoal)
      if (selectedPersona) setPersona(selectedPersona)
      if (selectedIndustry) setIndustry(selectedIndustry)
      if (selectedTone) setTone(selectedTone)
      setObjections(selectedObjections)
      await startSession()
      router.push('/roleplay')
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const toggleObjection = (objection: Objection) => {
    setSelectedObjections((prev) =>
      prev.includes(objection)
        ? prev.filter((o) => o !== objection)
        : [...prev, objection],
    )
  }

  return (
    <Container size="md">
      <PageHeader
        title="Create Training Session"
        subtitle="Configure your practice scenario"
        className="mb-8"
      />

      {/* Stepper */}
      <div className="mb-8">
        <Stepper steps={steps} currentStep={currentStep} />
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {currentStep === 1 && (
            <Step1GoalSelection
              selectedGoal={selectedGoal}
              onSelect={setSelectedGoal}
            />
          )}

          {currentStep === 2 && (
            <Step2PersonaConfig
              selectedPersona={selectedPersona}
              selectedIndustry={selectedIndustry}
              selectedTone={selectedTone}
              onSelectPersona={setSelectedPersona}
              onSelectIndustry={setSelectedIndustry}
              onSelectTone={setSelectedTone}
            />
          )}

          {currentStep === 3 && (
            <Step3ObjectionPack
              selectedObjections={selectedObjections}
              onToggle={toggleObjection}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation Buttons */}
      <div className="mt-8 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={handleBack}
          disabled={currentStep === 1}
          className="gap-2 rounded-xl"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <Button
          onClick={handleNext}
          disabled={!canProceed()}
          className="btn-primary gap-2 rounded-xl"
        >
          {currentStep === 3 ? (
            <>
              Start Role-Play
              <Play className="h-4 w-4" />
            </>
          ) : (
            <>
              Next
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </Container>
  )
}

// Step 1 - Training Goal Selection
function Step1GoalSelection({
  selectedGoal,
  onSelect,
}: {
  selectedGoal: TrainingGoal | null
  onSelect: (goal: TrainingGoal) => void
}) {
  return (
    <div className="space-y-4">
      <h2 className="mb-4 text-xl font-semibold">
        What do you want to practice?
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        {(
          Object.entries(TRAINING_GOALS) as [
            TrainingGoal,
            (typeof TRAINING_GOALS)[TrainingGoal],
          ][]
        ).map(([key, goal]) => (
          <GlassCard
            key={key}
            hover
            padding="md"
            className={cn(
              'cursor-pointer transition-all',
              selectedGoal === key && 'bg-white/90 ring-2 ring-blue-500',
            )}
            onClick={() => onSelect(key)}
          >
            <div className="flex items-start gap-4">
              <div className="text-3xl">{goal.icon}</div>
              <div className="flex-1">
                <h3 className="font-semibold">{goal.label}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {goal.description}
                </p>
              </div>
              {selectedGoal === key && (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500">
                  <Check className="h-4 w-4 text-white" />
                </div>
              )}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}

// Step 2 - Prospect Persona Configuration
function Step2PersonaConfig({
  selectedPersona,
  selectedIndustry,
  selectedTone,
  onSelectPersona,
  onSelectIndustry,
  onSelectTone,
}: {
  selectedPersona: ProspectPersona | null
  selectedIndustry: Industry | null
  selectedTone: ProspectTone | null
  onSelectPersona: (persona: ProspectPersona) => void
  onSelectIndustry: (industry: Industry) => void
  onSelectTone: (tone: ProspectTone) => void
}) {
  return (
    <div className="space-y-6">
      <h2 className="mb-4 text-xl font-semibold">Configure your prospect</h2>

      <GlassCard>
        <div className="space-y-6">
          {/* Industry Select */}
          <div className="space-y-2">
            <Label>Industry</Label>
            <Select
              value={selectedIndustry || ''}
              onValueChange={(value) => onSelectIndustry(value as Industry)}
            >
              <SelectTrigger className="w-full rounded-xl">
                <SelectValue placeholder="Select an industry" />
              </SelectTrigger>
              <SelectContent>
                {(
                  Object.entries(INDUSTRIES) as [
                    Industry,
                    (typeof INDUSTRIES)[Industry],
                  ][]
                ).map(([key, industry]) => (
                  <SelectItem key={key} value={key}>
                    {industry.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Persona Select */}
          <div className="space-y-2">
            <Label>Prospect Role</Label>
            <Select
              value={selectedPersona || ''}
              onValueChange={(value) =>
                onSelectPersona(value as ProspectPersona)
              }
            >
              <SelectTrigger className="w-full rounded-xl">
                <SelectValue placeholder="Select a persona" />
              </SelectTrigger>
              <SelectContent>
                {(
                  Object.entries(PROSPECT_PERSONAS) as [
                    ProspectPersona,
                    (typeof PROSPECT_PERSONAS)[ProspectPersona],
                  ][]
                ).map(([key, persona]) => (
                  <SelectItem key={key} value={key}>
                    <div>
                      <span>{persona.label}</span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        — {persona.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tone Select */}
          <div className="space-y-2">
            <Label>Prospect Tone</Label>
            <Select
              value={selectedTone || ''}
              onValueChange={(value) => onSelectTone(value as ProspectTone)}
            >
              <SelectTrigger className="w-full rounded-xl">
                <SelectValue placeholder="Select their tone" />
              </SelectTrigger>
              <SelectContent>
                {(
                  Object.entries(PROSPECT_TONES) as [
                    ProspectTone,
                    (typeof PROSPECT_TONES)[ProspectTone],
                  ][]
                ).map(([key, tone]) => (
                  <SelectItem key={key} value={key}>
                    <div>
                      <span>{tone.label}</span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        — {tone.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </GlassCard>

      {/* Preview */}
      {selectedPersona && selectedIndustry && selectedTone && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <GlassCard variant="subtle" padding="md">
            <p className="text-sm">
              <span className="font-medium">Preview:</span> You'll be speaking
              with a{' '}
              <span className="font-medium text-blue-600">
                {selectedTone &&
                  PROSPECT_TONES[selectedTone].label.toLowerCase()}
              </span>{' '}
              <span className="font-medium text-blue-600">
                {selectedPersona && PROSPECT_PERSONAS[selectedPersona].label}
              </span>{' '}
              in the{' '}
              <span className="font-medium text-blue-600">
                {selectedIndustry && INDUSTRIES[selectedIndustry].label}
              </span>{' '}
              industry.
            </p>
          </GlassCard>
        </motion.div>
      )}
    </div>
  )
}

// Step 3 - Objection Pack Selection
function Step3ObjectionPack({
  selectedObjections,
  onToggle,
}: {
  selectedObjections: Objection[]
  onToggle: (objection: Objection) => void
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Select objections to practice</h2>
        <span className="text-sm text-muted-foreground">
          {selectedObjections.length} selected
        </span>
      </div>

      <GlassCard>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            Object.entries(OBJECTIONS) as [
              Objection,
              (typeof OBJECTIONS)[Objection],
            ][]
          ).map(([key, objection]) => {
            const isSelected = selectedObjections.includes(key)
            return (
              <div
                key={key}
                onClick={() => onToggle(key)}
                className={cn(
                  'cursor-pointer rounded-xl border-2 p-4 transition-all',
                  isSelected
                    ? 'border-blue-500 bg-blue-50/50'
                    : 'border-transparent bg-white/50 hover:bg-white/80',
                )}
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={isSelected}
                    className="mt-0.5"
                    onCheckedChange={() => onToggle(key)}
                  />
                  <div className="flex-1">
                    <p className="font-medium">{objection.label}</p>
                    <p className="mt-1 text-sm italic text-muted-foreground">
                      "{objection.example}"
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </GlassCard>

      {selectedObjections.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <GlassCard variant="subtle" padding="md">
            <p className="text-sm text-muted-foreground">
              💡 <span className="font-medium">Tip:</span> The AI will naturally
              weave these objections into the conversation. Be prepared to
              handle them when they come up!
            </p>
          </GlassCard>
        </motion.div>
      )}
    </div>
  )
}
