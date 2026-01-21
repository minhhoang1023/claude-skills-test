'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

type ProcessingStep = 'fetching' | 'analyzing' | 'cutting' | 'merging'

interface ProcessingStateProps {
  currentStep: ProcessingStep
}

interface Step {
  id: ProcessingStep
  label: string
  description: string
  icon: string
}

const steps: Step[] = [
  {
    id: 'fetching',
    label: 'Fetching Transcript',
    description: 'Extracting video content and captions',
    icon: '📥',
  },
  {
    id: 'analyzing',
    label: 'Analyzing for Viral Moments',
    description: 'AI is identifying the most engaging segments',
    icon: '🧠',
  },
  {
    id: 'cutting',
    label: 'Cutting Clips',
    description: 'Precisely extracting viral moments',
    icon: '✂️',
  },
  {
    id: 'merging',
    label: 'Merging Final Video',
    description: 'Combining clips into a masterpiece',
    icon: '🎬',
  },
]

export default function ProcessingState({ currentStep }: ProcessingStateProps) {
  const currentStepIndex = steps.findIndex((s) => s.id === currentStep)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const targetProgress = ((currentStepIndex + 1) / steps.length) * 100
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= targetProgress) {
          clearInterval(interval)
          return targetProgress
        }
        return prev + 1
      })
    }, 20)

    return () => clearInterval(interval)
  }, [currentStepIndex])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto"
    >
      {/* Progress bar */}
      <div className="mb-12">
        <div className="relative h-3 bg-dark-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-neon-blue via-neon-cyan to-neon-purple rounded-full"
            style={{
              boxShadow: '0 0 20px rgba(0, 217, 255, 0.6)',
            }}
          />

          {/* Shimmer effect */}
          <motion.div
            animate={{
              x: [-100, 400],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
        </div>

        <div className="flex justify-between items-center mt-3">
          <span className="text-sm text-gray-400 font-mono">{Math.round(progress)}%</span>
          <span className="text-sm text-neon-cyan font-mono">
            Step {currentStepIndex + 1} of {steps.length}
          </span>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {steps.map((step, index) => {
          const isCompleted = index < currentStepIndex
          const isActive = index === currentStepIndex
          const isPending = index > currentStepIndex

          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`
                relative p-6 rounded-xl border-2 transition-all duration-500
                ${isActive
                  ? 'bg-dark-800 border-neon-cyan shadow-neon'
                  : isCompleted
                    ? 'bg-dark-800/50 border-neon-blue/30'
                    : 'bg-dark-800/30 border-dark-600'
                }
              `}
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div
                  className={`
                    flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-2xl
                    transition-all duration-500
                    ${isActive
                      ? 'bg-gradient-to-br from-neon-blue to-neon-cyan shadow-neon'
                      : isCompleted
                        ? 'bg-neon-blue/20'
                        : 'bg-dark-700'
                    }
                  `}
                >
                  {isCompleted ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                    >
                      ✓
                    </motion.div>
                  ) : (
                    <span>{step.icon}</span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3
                    className={`
                      text-xl font-bold mb-1 transition-colors duration-300
                      ${isActive ? 'text-neon-cyan' : isCompleted ? 'text-white' : 'text-gray-500'}
                    `}
                  >
                    {step.label}
                  </h3>
                  <p
                    className={`
                      text-sm transition-colors duration-300
                      ${isActive ? 'text-gray-300' : 'text-gray-500'}
                    `}
                  >
                    {step.description}
                  </p>
                </div>

                {/* Status indicator */}
                <div className="flex-shrink-0">
                  {isActive && (
                    <motion.div
                      animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 1, 0.5],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="w-3 h-3 rounded-full bg-neon-cyan shadow-neon"
                    />
                  )}
                  {isCompleted && (
                    <div className="w-3 h-3 rounded-full bg-neon-blue" />
                  )}
                  {isPending && (
                    <div className="w-3 h-3 rounded-full bg-dark-600" />
                  )}
                </div>
              </div>

              {/* Active step shimmer */}
              {isActive && (
                <motion.div
                  className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <motion.div
                    animate={{
                      x: [-200, 600],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    className="absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-neon-cyan/10 to-transparent"
                  />
                </motion.div>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Loading message */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center mt-8 text-gray-400"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="inline-block"
        >
          ⚡
        </motion.div>
        <p className="mt-2">Hang tight, AI is working its magic...</p>
      </motion.div>
    </motion.div>
  )
}
