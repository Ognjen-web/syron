'use client'

import { motion } from 'framer-motion'

interface FloatingShape {
  color: string
  size: string
  position: { top?: string; bottom?: string; left?: string; right?: string }
  delay: number
}

const defaultShapes: FloatingShape[] = [
  {
    color: 'bg-blue-400/30',
    size: 'w-96 h-96',
    position: { top: '-10%', left: '-10%' },
    delay: 0,
  },
  {
    color: 'bg-purple-400/30',
    size: 'w-80 h-80',
    position: { top: '20%', right: '-5%' },
    delay: 2,
  },
  {
    color: 'bg-pink-400/20',
    size: 'w-72 h-72',
    position: { bottom: '10%', left: '20%' },
    delay: 4,
  },
  {
    color: 'bg-teal-400/20',
    size: 'w-64 h-64',
    position: { bottom: '-5%', right: '15%' },
    delay: 6,
  },
]

interface AnimatedBackgroundProps {
  shapes?: FloatingShape[]
  className?: string
}

export function AnimatedBackground({
  shapes = defaultShapes,
  className = '',
}: AnimatedBackgroundProps) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 overflow-hidden ${className}`}
    >
      {/* Base gradient */}
      <div className="gradient-hero absolute inset-0" />

      {/* Floating shapes */}
      {shapes.map((shape, index) => (
        <motion.div
          key={index}
          className={`floating-shape ${shape.color} ${shape.size}`}
          style={shape.position}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{
            scale: [0.8, 1, 0.9, 1.05, 0.8],
            opacity: [0.4, 0.6, 0.5, 0.7, 0.4],
            x: [0, 30, -20, 10, 0],
            y: [0, -20, 30, -10, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            delay: shape.delay,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Noise overlay for texture */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  )
}
