'use client';

import { useState, useEffect, useCallback } from 'react';
import UrlInput from '@/components/UrlInput';
import ProcessingStatus from '@/components/ProcessingStatus';
import VideoResult from '@/components/VideoResult';
import {
  startProcessing,
  checkStatus,
  StatusResponse,
  ProcessingStep,
  Moment,
} from '@/lib/api';

type AppState = 'idle' | 'processing' | 'completed' | 'error';

export default function Home() {
  const [appState, setAppState] = useState<AppState>('idle');
  const [jobId, setJobId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<ProcessingStep>('downloading');
  const [percent, setPercent] = useState(0);
  const [moments, setMoments] = useState<Moment[]>([]);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  console.log('[Page] Current state:', appState, 'jobId:', jobId);

  const pollStatus = useCallback(async (id: string) => {
    try {
      const status: StatusResponse = await checkStatus(id);
      console.log('[Page] Poll result:', status);

      if (status.status === 'completed' && status.result) {
        console.log('[Page] Job completed!', 'thumbnail_url:', status.result.thumbnail_url);
        setMoments(status.result.moments || []);
        setThumbnailUrl(status.result.thumbnail_url);
        setAppState('completed');
        return true;
      }

      if (status.status === 'failed') {
        console.log('[Page] Job failed:', status.error);
        setError(status.error || 'Processing failed');
        setAppState('error');
        return true;
      }

      if (status.progress) {
        setCurrentStep(status.progress.step);
        setPercent(status.progress.percent);
      }

      return false;
    } catch (err) {
      console.error('[Page] Poll error:', err);
      setError(err instanceof Error ? err.message : 'Failed to check status');
      setAppState('error');
      return true;
    }
  }, []);

  useEffect(() => {
    if (appState !== 'processing' || !jobId) return;

    console.log('[Page] Starting polling for job:', jobId);
    let intervalId: NodeJS.Timeout;

    const poll = async () => {
      const isDone = await pollStatus(jobId);
      if (isDone) {
        console.log('[Page] Polling complete, clearing interval');
        clearInterval(intervalId);
      }
    };

    poll();
    intervalId = setInterval(poll, 2000);

    return () => {
      console.log('[Page] Cleanup: clearing polling interval');
      clearInterval(intervalId);
    };
  }, [appState, jobId, pollStatus]);

  const handleSubmit = async (url: string) => {
    console.log('[Page] handleSubmit called with:', url);
    setError(null);
    setAppState('processing');
    setCurrentStep('downloading');
    setPercent(0);

    try {
      const response = await startProcessing(url);
      console.log('[Page] Process started, jobId:', response.job_id);
      setJobId(response.job_id);
    } catch (err) {
      console.error('[Page] Start processing error:', err);
      setError(err instanceof Error ? err.message : 'Failed to start processing');
      setAppState('error');
    }
  };

  const handleReset = () => {
    console.log('[Page] Resetting state');
    setAppState('idle');
    setJobId(null);
    setCurrentStep('downloading');
    setPercent(0);
    setMoments([]);
    setThumbnailUrl(undefined);
    setError(null);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-5xl sm:text-6xl font-bold font-space-grotesk mb-4">
          <span className="text-white">VIBE</span>
          <span className="gradient-text-up"> CUT</span>
        </h1>
        <p className="text-cool-gray text-lg sm:text-xl font-inter">
          Turn long videos into viral clips
        </p>
      </div>

      {/* Main content */}
      <div className="w-full max-w-2xl">
        {appState === 'idle' && (
          <UrlInput onSubmit={handleSubmit} isLoading={false} />
        )}

        {appState === 'processing' && (
          <ProcessingStatus currentStep={currentStep} percent={percent} />
        )}

        {appState === 'completed' && jobId && (
          <VideoResult jobId={jobId} moments={moments} thumbnailUrl={thumbnailUrl} onReset={handleReset} />
        )}

        {appState === 'error' && (
          <div className="card text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-6 h-6 text-red-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2 font-space-grotesk">
              Something went wrong
            </h3>
            <p className="text-cool-gray mb-6 font-inter">{error}</p>
            <button onClick={handleReset} className="btn-primary">
              Try again
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-16 text-center text-cool-gray text-sm font-inter">
        <p>Paste any YouTube URL and let AI find the best moments</p>
      </footer>
    </main>
  );
}
