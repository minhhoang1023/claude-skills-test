'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface Clip {
  url: string
  quote: string
  reason: string
  start_time: number
  end_time: number
}

interface ClipPreviewProps {
  clip: Clip
  index: number
}

export default function ClipPreview({ clip, index }: ClipPreviewProps) {
  const [isPlaying, setIsPlaying] = useState(false)

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const duration = clip.end_time - clip.start_time

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group relative bg-dark-800 rounded-2xl overflow-hidden border border-dark-600 hover:border-neon-blue/50 transition-all duration-300 hover:shadow-neon"
    >
      {/* Video player */}
      <div className="relative aspect-video bg-dark-900 overflow-hidden">
        <video
          src={clip.url}
          className="w-full h-full object-cover"
          controls
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />

        {/* Play overlay */}
        {!isPlaying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-colors duration-300"
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="w-16 h-16 rounded-full bg-neon-cyan/90 flex items-center justify-center shadow-neon cursor-pointer"
            >
              <svg
                className="w-8 h-8 text-dark-900 ml-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
              </svg>
            </motion.div>
          </motion.div>
        )}

        {/* Duration badge */}
        <div className="absolute top-3 right-3 px-3 py-1 bg-dark-900/90 backdrop-blur-sm rounded-lg text-xs font-mono text-neon-cyan border border-neon-cyan/30">
          {duration.toFixed(0)}s
        </div>

        {/* Timestamp range */}
        <div className="absolute bottom-3 left-3 px-3 py-1 bg-dark-900/90 backdrop-blur-sm rounded-lg text-xs font-mono text-gray-300 border border-dark-600">
          {formatTime(clip.start_time)} - {formatTime(clip.end_time)}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Quote */}
        <div className="mb-4">
          <div className="flex items-start gap-2 mb-2">
            <span className="text-2xl">💬</span>
            <h3 className="text-lg font-bold text-white leading-tight flex-1">
              "{clip.quote}"
            </h3>
          </div>
        </div>

        {/* Reason */}
        <div className="mb-4">
          <div className="flex items-start gap-2">
            <span className="text-xl flex-shrink-0">✨</span>
            <div className="flex-1">
              <p className="text-xs text-gray-400 mb-1 uppercase tracking-wider font-semibold">
                Why it's viral
              </p>
              <p className="text-sm text-gray-300 leading-relaxed">{clip.reason}</p>
            </div>
          </div>
        </div>

        {/* Download button */}
        <motion.a
          href={clip.url}
          download
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="
            flex items-center justify-center gap-2 w-full py-3 px-4
            bg-gradient-to-r from-neon-blue/20 to-neon-cyan/20
            hover:from-neon-blue/30 hover:to-neon-cyan/30
            border border-neon-blue/30 hover:border-neon-cyan/50
            rounded-lg text-neon-cyan font-semibold text-sm
            transition-all duration-300
          "
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Download Clip
        </motion.a>
      </div>

      {/* Hover glow effect */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: 'radial-gradient(circle at center, rgba(0, 217, 255, 0.1) 0%, transparent 70%)',
        }}
      />
    </motion.div>
  )
}
