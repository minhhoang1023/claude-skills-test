'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import UrlInput from '@/components/UrlInput'
import ProcessingState from '@/components/ProcessingState'
import ClipPreview from '@/components/ClipPreview'
import { submitUrl, analyzeTranscript, processVideo } from '@/lib/api'

type ProcessingStep = 'idle' | 'fetching' | 'analyzing' | 'cutting' | 'merging' | 'complete' | 'error'

interface Clip {
  url: string
  quote: string
  reason: string
  start_time: number
  end_time: number
}

interface ProcessingResult {
  download_url: string
  clips: Clip[]
}

export default function Home() {
  const [currentStep, setCurrentStep] = useState<ProcessingStep>('idle')
  const [result, setResult] = useState<ProcessingResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleUrlSubmit = async (url: string) => {
    try {
      setError(null)
      setCurrentStep('fetching')
      console.log('[UI] URL submitted:', url)

      const transcriptData = await submitUrl(url)
      console.log('[API] Transcript received:', transcriptData.transcript.length, 'segments')

      setCurrentStep('analyzing')
      const analysisData = await analyzeTranscript(transcriptData.transcript)
      console.log('[API] Viral moments:', analysisData.moments.length)

      setCurrentStep('cutting')
      await new Promise(resolve => setTimeout(resolve, 1500))

      setCurrentStep('merging')
      const processResult = await processVideo(transcriptData.video_id, analysisData.moments)
      console.log('[API] Video ready:', processResult.download_url)

      setCurrentStep('complete')
      setResult(processResult)
    } catch (err) {
      console.error('Processing error:', err)
      setError(err instanceof Error ? err.message : 'An error occurred during processing')
      setCurrentStep('error')
    }
  }

  const handleReset = () => {
    setCurrentStep('idle')
    setResult(null)
    setError(null)
  }

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Animated background gradients */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-neon-blue/10 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-neon-cyan/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12 md:py-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-neon-blue via-neon-cyan to-neon-purple bg-clip-text text-transparent">
            Viral Clip Creator
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 font-light">
            AI-powered extraction of viral moments from any video
          </p>
        </motion.div>

        {/* Main Content */}
        {currentStep === 'idle' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <UrlInput onSubmit={handleUrlSubmit} />
          </motion.div>
        )}

        {currentStep !== 'idle' && currentStep !== 'complete' && currentStep !== 'error' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <ProcessingState currentStep={currentStep} />
          </motion.div>
        )}

        {currentStep === 'error' && error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl mx-auto"
          >
            <div className="bg-red-900/20 border border-red-500/50 rounded-2xl p-8 text-center">
              <div className="text-red-400 text-5xl mb-4">⚠️</div>
              <h3 className="text-2xl font-bold text-red-300 mb-2">Processing Failed</h3>
              <p className="text-gray-300 mb-6">{error}</p>
              <button
                onClick={handleReset}
                className="px-8 py-3 bg-gradient-to-r from-neon-blue to-neon-cyan text-dark-900 font-semibold rounded-lg hover:shadow-neon-strong transition-all duration-300"
              >
                Try Again
              </button>
            </div>
          </motion.div>
        )}

        {currentStep === 'complete' && result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            {/* Download button for merged video */}
            <div className="text-center mb-12">
              <motion.a
                href={result.download_url}
                download
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-neon-blue to-neon-cyan text-dark-900 font-bold text-lg rounded-xl hover:shadow-neon-strong transition-all duration-300 transform hover:scale-105"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Merged Video
              </motion.a>
              <p className="text-gray-400 mt-3 text-sm">All clips combined into one viral-ready video</p>
            </div>

            {/* Individual clips */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold mb-8 text-center">
                <span className="bg-gradient-to-r from-neon-cyan to-neon-purple bg-clip-text text-transparent">
                  Your Viral Clips
                </span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {result.clips.map((clip, index) => (
                  <ClipPreview key={index} clip={clip} index={index} />
                ))}
              </div>
            </div>

            {/* Reset button */}
            <div className="text-center mt-12">
              <button
                onClick={handleReset}
                className="px-8 py-3 bg-dark-700 hover:bg-dark-600 border border-neon-blue/30 text-neon-cyan font-semibold rounded-lg transition-all duration-300 hover:shadow-neon"
              >
                Create Another Video
              </button>
            </div>
          </motion.div>
        )}

        {/* Feature highlights - show only on idle */}
        {currentStep === 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 max-w-5xl mx-auto"
          >
            {[
              { icon: '🎯', title: 'AI-Powered', desc: 'Smart analysis finds the most viral moments' },
              { icon: '⚡', title: 'Lightning Fast', desc: 'Process videos in seconds, not hours' },
              { icon: '🎬', title: 'Pro Quality', desc: 'Cinema-grade cuts ready for social media' },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
                className="text-center p-6 rounded-xl bg-dark-800/50 border border-dark-600 hover:border-neon-blue/50 transition-all duration-300"
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-2 text-neon-cyan">{feature.title}</h3>
                <p className="text-gray-400">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </main>
  )
}
