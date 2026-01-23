'use client';

import { useState } from 'react';
import { isValidYouTubeUrl } from '@/lib/api';

interface UrlInputProps {
  onSubmit: (url: string) => void;
  isLoading: boolean;
}

export default function UrlInput({ onSubmit, isLoading }: UrlInputProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('[UrlInput] Submit clicked, URL:', url);

    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      setError('Please enter a YouTube URL');
      return;
    }

    if (!isValidYouTubeUrl(trimmedUrl)) {
      console.log('[UrlInput] Invalid URL format');
      setError('Please enter a valid YouTube URL');
      return;
    }

    setError('');
    console.log('[UrlInput] URL validated, calling onSubmit');
    onSubmit(trimmedUrl);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
    if (error) setError('');
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="relative">
        <input
          type="text"
          value={url}
          onChange={handleChange}
          placeholder="Paste YouTube URL here..."
          className="input-url pr-4"
          disabled={isLoading}
          autoFocus
        />
        {error && (
          <p className="absolute -bottom-6 left-0 text-red-400 text-sm">
            {error}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading || !url.trim()}
        className="btn-primary w-full mt-8 text-lg"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Processing...
          </span>
        ) : (
          'Make it viral'
        )}
      </button>
    </form>
  );
}
