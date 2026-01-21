'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface UrlInputProps {
  onSubmit: (url: string) => void
}

export default function UrlInput({ onSubmit }: UrlInputProps) {
  const [url, setUrl] = useState('')
  const [isValid, setIsValid] = useState(true)
  const [isFocused, setIsFocused] = useState(false)

  const validateYoutubeUrl = (url: string): boolean => {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\/)[\w-]+/
    return youtubeRegex.test(url)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!url.trim()) {
      setIsValid(false)
      return
    }

    if (!validateYoutubeUrl(url)) {
      setIsValid(false)
      return
    }

    console.log('[UI] URL submitted:', url)
    onSubmit(url)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value)
    setIsValid(true)
  }

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto"
    >
      <form onSubmit={handleSubmit} className="relative">
        {/* Glow effect on focus */}
        {isFocused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute -inset-4 bg-gradient-to-r from-neon-blue/20 to-neon-cyan/20 rounded-3xl blur-xl"
          />
        )}

        <div className="relative">
          <div
            className={`
              relative flex items-stretch gap-4 p-3
              bg-dark-800 rounded-2xl
              border-2 transition-all duration-300
              ${isFocused
                ? 'border-neon-cyan shadow-neon-strong'
                : isValid
                  ? 'border-dark-600 hover:border-neon-blue/50'
                  : 'border-red-500/50'
              }
            `}
          >
            {/* Icon */}
            <div className="flex items-center justify-center px-4">
              <svg
                className={`w-8 h-8 transition-colors duration-300 ${
                  isFocused ? 'text-neon-cyan' : 'text-gray-500'
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>

            {/* Input */}
            <input
              type="text"
              value={url}
              onChange={handleChange}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Paste your YouTube URL here..."
              className="
                flex-1 bg-transparent text-white text-xl md:text-2xl
                placeholder-gray-500 focus:outline-none py-4
                font-light tracking-wide
              "
            />

            {/* Submit button */}
            <motion.button
              type="submit"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="
                px-8 py-4 rounded-xl font-bold text-lg
                bg-gradient-to-r from-neon-blue to-neon-cyan
                text-dark-900 hover:shadow-neon-strong
                transition-all duration-300
                disabled:opacity-50 disabled:cursor-not-allowed
              "
              disabled={!url.trim()}
            >
              <span className="hidden md:inline">Create Clips</span>
              <span className="md:hidden">Go</span>
            </motion.button>
          </div>

          {/* Error message */}
          {!isValid && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute left-0 -bottom-8 text-red-400 text-sm flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              Please enter a valid YouTube URL
            </motion.div>
          )}
        </div>
      </form>

      {/* Helper text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center mt-6 text-gray-500 text-sm"
      >
        Supports YouTube videos and Shorts
      </motion.div>
    </motion.div>
  )
}
