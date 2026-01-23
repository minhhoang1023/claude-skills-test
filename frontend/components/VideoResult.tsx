'use client';

import { Moment, getDownloadUrl, getThumbnailUrl } from '@/lib/api';

interface VideoResultProps {
  jobId: string;
  moments: Moment[];
  thumbnailUrl?: string;
  onReset: () => void;
}

export default function VideoResult({ jobId, moments, thumbnailUrl, onReset }: VideoResultProps) {
  const videoUrl = getDownloadUrl(jobId);
  const thumbnailFullUrl = thumbnailUrl ? getThumbnailUrl(jobId) : null;

  console.log('[VideoResult] Rendering with jobId:', jobId, 'moments:', moments, 'thumbnailUrl:', thumbnailUrl);

  const handleDownload = () => {
    console.log('[VideoResult] Download clicked');
    window.open(videoUrl, '_blank');
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="card">
        {/* Success header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-cosmic-teal flex items-center justify-center">
            <svg
              className="w-6 h-6 text-white"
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
          <div>
            <h3 className="text-xl font-semibold text-white font-space-grotesk">
              Your clip is ready!
            </h3>
            <p className="text-cool-gray text-sm font-inter">
              {moments.length} viral moment{moments.length !== 1 ? 's' : ''} extracted
            </p>
          </div>
        </div>

        {/* Video preview */}
        <div className="relative aspect-video bg-black rounded-xl overflow-hidden mb-6">
          <video
            src={videoUrl}
            controls
            className="w-full h-full object-contain"
            preload="metadata"
          >
            Your browser does not support the video tag.
          </video>
        </div>

        {/* Thumbnail preview */}
        {thumbnailFullUrl && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-cool-gray mb-3 font-inter">
              Viral thumbnail:
            </h4>
            <div className="relative aspect-video bg-void-black rounded-xl overflow-hidden mb-3 border border-electric-indigo/20">
              <img
                src={thumbnailFullUrl}
                alt="Generated viral thumbnail"
                className="w-full h-full object-cover"
              />
            </div>
            <a
              href={thumbnailFullUrl}
              download={`vibecut_thumbnail_${jobId}.png`}
              className="inline-flex items-center gap-2 text-sm text-cosmic-teal hover:text-cosmic-teal/80 transition-colors font-inter"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Download thumbnail
            </a>
          </div>
        )}

        {/* Moments list */}
        {moments.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-cool-gray mb-3 font-inter">
              Extracted moments:
            </h4>
            <div className="space-y-2">
              {moments.map((moment, index) => (
                <div
                  key={index}
                  className="bg-void-black rounded-lg p-3 text-sm border border-electric-indigo/20"
                >
                  <div className="flex items-center gap-2 text-cosmic-teal mb-1 font-inter">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span>
                      {moment.start_time} - {moment.end_time}
                    </span>
                  </div>
                  <p className="text-cloud-white font-inter">{moment.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleDownload}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Download MP4
          </button>
          <button
            onClick={onReset}
            className="flex-1 py-3 px-8 rounded-lg border border-electric-indigo/20
                       text-cool-gray font-medium transition-all duration-200 font-inter
                       hover:bg-void-black hover:text-white hover:border-electric-indigo"
          >
            Try another video
          </button>
        </div>
      </div>
    </div>
  );
}
