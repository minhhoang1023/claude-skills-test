import { useEffect, useState } from 'react';
import { checkStatus } from '@/lib/api';

interface ProcessingStatusProps {
  jobId: string;
  onComplete: () => void;
  onError: (message: string) => void;
}

type StepStatus = 'pending' | 'in_progress' | 'completed';

interface ProcessingSteps {
  downloading: StepStatus;
  transcribing: StepStatus;
  analyzing: StepStatus;
  clipping: StepStatus;
}

const stepLabels = {
  downloading: 'Downloading video...',
  transcribing: 'Extracting transcript...',
  analyzing: 'Finding viral moments...',
  clipping: 'Creating clips...',
};

export default function ProcessingStatus({
  jobId,
  onComplete,
  onError,
}: ProcessingStatusProps) {
  const [steps, setSteps] = useState<ProcessingSteps>({
    downloading: 'pending',
    transcribing: 'pending',
    analyzing: 'pending',
    clipping: 'pending',
  });
  const [currentStep, setCurrentStep] = useState<string>('downloading');

  useEffect(() => {
    const pollStatus = async () => {
      try {
        const status = await checkStatus(jobId);

        if (status.status === 'completed') {
          onComplete();
          return;
        }

        if (status.status === 'failed') {
          onError('Processing failed');
          return;
        }

        if (status.steps) {
          setSteps(status.steps);
        }

        if (status.current_step) {
          setCurrentStep(status.current_step);
        }
      } catch (error: any) {
        onError(error.message || 'Failed to check status');
      }
    };

    const interval = setInterval(pollStatus, 2000);
    pollStatus();

    return () => clearInterval(interval);
  }, [jobId, onComplete, onError]);

  const getStepIcon = (status: StepStatus) => {
    if (status === 'completed') {
      return (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-lg">
          <svg
            className="w-5 h-5 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
      );
    }

    if (status === 'in_progress') {
      return (
        <div className="w-8 h-8 rounded-full border-3 border-primary-500 border-t-transparent animate-spin shadow-lg"></div>
      );
    }

    return (
      <div className="w-8 h-8 rounded-full border-2 border-gray-300 bg-white"></div>
    );
  };

  return (
    <div className="flex justify-center items-start pt-20">
      <div className="w-full max-w-lg">
        <div className="glass-card rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center animate-pulse-slow">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Processing Your Video
            </h2>
            <p className="text-gray-600">
              Our AI is analyzing your content...
            </p>
          </div>

          <div className="space-y-5">
            {Object.entries(stepLabels).map(([key, label]) => {
              const status = steps[key as keyof ProcessingSteps];
              const isActive = currentStep === key;

              return (
                <div
                  key={key}
                  className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-50 to-purple-50 shadow-md scale-105'
                      : status === 'completed'
                      ? 'bg-green-50'
                      : 'bg-gray-50 opacity-70'
                  }`}
                >
                  {getStepIcon(status)}
                  <span
                    className={`text-base font-medium ${
                      status === 'completed'
                        ? 'text-green-700'
                        : isActive
                        ? 'text-primary-700'
                        : 'text-gray-600'
                    }`}
                  >
                    {label}
                  </span>
                  {isActive && (
                    <span className="ml-auto">
                      <span className="flex gap-1">
                        <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500 flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              This usually takes 2-3 minutes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
