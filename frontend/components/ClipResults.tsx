import { useEffect, useState, useRef } from 'react';
import { getClips } from '@/lib/api';

interface ClipResultsProps {
  jobId: string;
  onReset: () => void;
}

interface Clip {
  clip_id: string;
  start_time: string;
  end_time: string;
  quote: string;
  reason: string;
  download_url: string;
}

export default function ClipResults({ jobId, onReset }: ClipResultsProps) {
  const [clips, setClips] = useState<Clip[]>([]);
  const [videoTitle, setVideoTitle] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [combinedClipUrl, setCombinedClipUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const fetchClips = async () => {
      try {
        const data = await getClips(jobId);
        setClips(data.clips);
        setVideoTitle(data.video_title);
        setPreviewUrl(data.preview_url || '');
        setCombinedClipUrl(data.combined_clip_url || '');
      } catch (error: any) {
        setError(error.message || 'Failed to load clips');
      } finally {
        setIsLoading(false);
      }
    };

    fetchClips();
  }, [jobId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center pt-20">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-start pt-20">
        <div className="w-full max-w-md">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-700 mb-4">{error}</p>
            <button
              onClick={onReset}
              className="bg-primary hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Calculate total duration from clips
  const totalDuration = clips.length * 30; // Each clip is 30 seconds
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="inline-block mb-4">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center shadow-xl">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
        <h2 className="text-4xl font-bold text-white mb-3">
          Your Clip Is Ready!
        </h2>
        {videoTitle && (
          <p className="text-xl text-white/90 mb-4 font-medium">{videoTitle}</p>
        )}
        <p className="text-white/70">
          {clips.length} viral moments • {formatDuration(totalDuration)} total
        </p>
      </div>

      {/* Video Player Section */}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="glass-card rounded-2xl shadow-2xl overflow-hidden">
          {/* Video Player */}
          <div className="relative bg-black aspect-[9/16] max-h-[70vh]">
            <video
              ref={videoRef}
              src={previewUrl}
              controls
              playsInline
              className="w-full h-full object-contain"
              poster=""
            >
              Your browser does not support the video tag.
            </video>
          </div>

          {/* Download Button */}
          <div className="p-4 bg-white/10 backdrop-blur-sm">
            <a
              href={combinedClipUrl}
              download="viral-clips.mp4"
              className="flex items-center justify-center gap-3 w-full bg-gradient-to-r from-primary-500 to-primary-700 hover:from-primary-600 hover:to-primary-800 text-white text-center font-semibold py-4 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl text-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download Combined Clip
            </a>
          </div>
        </div>
      </div>

      {/* Viral Moments List */}
      <div className="max-w-2xl mx-auto mb-8">
        <h3 className="text-xl font-bold text-white mb-4 text-center">Viral Moments Included</h3>
        <div className="space-y-3">
          {clips.map((clip, index) => (
            <div
              key={clip.clip_id}
              className="glass-card rounded-xl p-4 hover:bg-white/20 transition-all"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-primary-300">
                      {clip.start_time} - {clip.end_time}
                    </span>
                  </div>
                  <p className="text-white font-medium mb-1 line-clamp-2">
                    "{clip.quote}"
                  </p>
                  <p className="text-sm text-white/60 line-clamp-1">{clip.reason}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Process Another Button */}
      <div className="text-center">
        <button
          onClick={onReset}
          className="inline-flex items-center gap-2 glass-card hover:bg-white/20 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Process Another Video
        </button>
      </div>
    </div>
  );
}
