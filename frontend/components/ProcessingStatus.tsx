'use client';

import { ProcessingStep, STEP_LABELS, STEP_ORDER } from '@/lib/api';

interface ProcessingStatusProps {
  currentStep: ProcessingStep;
  percent: number;
}

export default function ProcessingStatus({
  currentStep,
  percent,
}: ProcessingStatusProps) {
  const currentStepIndex = STEP_ORDER.indexOf(currentStep);

  console.log('[ProcessingStatus] Rendering step:', currentStep, 'percent:', percent);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="card animate-pulse-glow">
        <h3 className="text-xl font-semibold text-center mb-6 font-space-grotesk">
          Creating your viral clip...
        </h3>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-cool-gray mb-2 font-inter">
            <span>{STEP_LABELS[currentStep]}</span>
            <span>{percent}%</span>
          </div>
          <div className="h-2 bg-void-black rounded-full overflow-hidden border border-electric-indigo/20">
            <div
              className="h-full progress-bar-shimmer rounded-full transition-all duration-500 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {/* Step indicators */}
        <div className="space-y-3">
          {STEP_ORDER.map((step, index) => {
            const isCompleted = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const isPending = index > currentStepIndex;

            return (
              <div
                key={step}
                className={`flex items-center gap-3 transition-opacity duration-300 ${
                  isPending ? 'opacity-40' : 'opacity-100'
                }`}
              >
                {/* Status icon */}
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isCompleted
                      ? 'bg-cosmic-teal'
                      : isCurrent
                      ? 'bg-electric-indigo'
                      : 'bg-void-black border border-electric-indigo/20'
                  }`}
                >
                  {isCompleted ? (
                    <svg
                      className="w-4 h-4 text-white"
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
                  ) : isCurrent ? (
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  ) : (
                    <div className="w-2 h-2 bg-cool-gray rounded-full" />
                  )}
                </div>

                {/* Step label */}
                <span
                  className={`text-sm font-inter ${
                    isCurrent ? 'text-white font-medium' : 'text-cool-gray'
                  }`}
                >
                  {STEP_LABELS[step]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
