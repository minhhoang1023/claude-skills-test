'use client';

import { useState } from 'react';
import UrlInput from '@/components/UrlInput';
import ProcessingStatus from '@/components/ProcessingStatus';
import ClipResults from '@/components/ClipResults';
import { submitVideo } from '@/lib/api';

type AppState = 'idle' | 'processing' | 'completed' | 'error';

export default function Home() {
  const [state, setState] = useState<AppState>('idle');
  const [jobId, setJobId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (url: string) => {
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = await submitVideo(url);
      setJobId(response.job_id);
      setState('processing');
    } catch (error: any) {
      setErrorMessage(error.message || 'Failed to submit video');
      setState('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = () => {
    setState('completed');
  };

  const handleError = (message: string) => {
    setErrorMessage(message);
    setState('error');
  };

  const handleReset = () => {
    setState('idle');
    setJobId(null);
    setErrorMessage('');
  };

  return (
    <main className="min-h-screen">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Hero Section - Only show on idle state */}
        {state === 'idle' && (
          <>
            <div className="text-center mb-16 max-w-4xl mx-auto">
              <div className="inline-block mb-6">
                <span className="bg-white/20 backdrop-blur-sm text-white text-sm font-semibold px-4 py-2 rounded-full border border-white/30">
                  AI-Powered Video Clipping
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-6 leading-tight">
                Turn Long Videos into{' '}
                <span className="relative inline-block">
                  <span className="relative z-10">Viral Clips</span>
                  <span className="absolute inset-0 bg-gradient-to-r from-accent-pink to-yellow-300 blur-lg opacity-50 animate-pulse-slow"></span>
                </span>
              </h1>

              <p className="text-xl md:text-2xl text-white/90 mb-4 font-medium">
                AI finds the best moments. You get shareable clips in minutes.
              </p>

              <p className="text-lg text-white/70 mb-12 max-w-2xl mx-auto">
                Perfect for TikTok, Instagram Reels, YouTube Shorts, and more
              </p>

              {/* Input Section */}
              <div className="mb-16">
                <UrlInput onSubmit={handleSubmit} isLoading={isSubmitting} />
              </div>

              {/* Feature Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <div className="glass-card rounded-2xl p-6 text-center hover:scale-105 transition-transform">
                  <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Lightning Fast</h3>
                  <p className="text-gray-600 text-sm">Process videos in minutes, not hours</p>
                </div>

                <div className="glass-card rounded-2xl p-6 text-center hover:scale-105 transition-transform">
                  <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-accent-pink to-accent-purple rounded-xl flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">AI-Powered</h3>
                  <p className="text-gray-600 text-sm">Smart analysis finds viral-worthy moments</p>
                </div>

                <div className="glass-card rounded-2xl p-6 text-center hover:scale-105 transition-transform">
                  <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Ready to Share</h3>
                  <p className="text-gray-600 text-sm">Optimized for social media platforms</p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Processing State */}
        {state === 'processing' && jobId && (
          <ProcessingStatus
            jobId={jobId}
            onComplete={handleComplete}
            onError={handleError}
          />
        )}

        {/* Completed State */}
        {state === 'completed' && jobId && (
          <ClipResults jobId={jobId} onReset={handleReset} />
        )}

        {/* Error State */}
        {state === 'error' && (
          <div className="flex justify-center items-start pt-20">
            <div className="w-full max-w-md">
              <div className="glass-card rounded-2xl p-8 text-center border-red-300">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-red-600 text-xl font-bold mb-3">
                  Processing Failed
                </div>
                <p className="text-gray-700 mb-6">
                  {errorMessage || 'Something went wrong. Please try again.'}
                </p>
                <button
                  onClick={handleReset}
                  className="bg-gradient-to-r from-primary-500 to-primary-700 hover:from-primary-600 hover:to-primary-800 text-white font-semibold py-3 px-8 rounded-xl transition-all shadow-lg hover:shadow-xl"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
