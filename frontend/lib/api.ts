const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export type ProcessingStep =
  | 'downloading'
  | 'transcribing'
  | 'analyzing'
  | 'generating_thumbnail'
  | 'cutting'
  | 'merging'
  | 'converting';

export type JobStatus = 'processing' | 'completed' | 'failed';

export interface Moment {
  start_time: string;
  end_time: string;
  reason: string;
}

export interface ProcessResponse {
  job_id: string;
  status: JobStatus;
  message: string;
}

export interface StatusResponse {
  job_id: string;
  status: JobStatus;
  progress?: {
    step: ProcessingStep;
    percent: number;
  };
  result?: {
    download_url: string;
    thumbnail_url?: string;
    moments: Moment[];
  };
  error?: string;
}

export interface ApiError {
  error: string;
}

export async function startProcessing(youtubeUrl: string): Promise<ProcessResponse> {
  console.log('[API] Starting processing for URL:', youtubeUrl);

  const response = await fetch(`${API_BASE_URL}/api/process`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ youtube_url: youtubeUrl }),
  });

  const data = await response.json();
  console.log('[API] Process response:', data);

  if (!response.ok) {
    console.error('[API] Process error:', data);
    throw new Error((data as ApiError).error || 'Failed to start processing');
  }

  return data as ProcessResponse;
}

export async function checkStatus(jobId: string): Promise<StatusResponse> {
  console.log('[API] Checking status for job:', jobId);

  const response = await fetch(`${API_BASE_URL}/api/status/${jobId}`);
  const data = await response.json();
  console.log('[API] Status response:', data);

  if (!response.ok) {
    console.error('[API] Status error:', data);
    throw new Error((data as ApiError).error || 'Failed to check status');
  }

  return data as StatusResponse;
}

export function getDownloadUrl(jobId: string): string {
  return `${API_BASE_URL}/api/download/${jobId}`;
}

export function getThumbnailUrl(jobId: string): string {
  return `${API_BASE_URL}/api/thumbnail/${jobId}`;
}

export function isValidYouTubeUrl(url: string): boolean {
  const patterns = [
    /^https?:\/\/(www\.)?youtube\.com\/watch\?v=[\w-]+/,
    /^https?:\/\/youtu\.be\/[\w-]+/,
    /^https?:\/\/(www\.)?youtube\.com\/shorts\/[\w-]+/,
  ];
  return patterns.some(pattern => pattern.test(url));
}

export const STEP_LABELS: Record<ProcessingStep, string> = {
  downloading: 'Downloading video',
  transcribing: 'Transcribing audio',
  analyzing: 'Analyzing content',
  generating_thumbnail: 'Generating thumbnail',
  cutting: 'Cutting clips',
  merging: 'Merging segments',
  converting: 'Converting to MP4',
};

export const STEP_ORDER: ProcessingStep[] = [
  'downloading',
  'transcribing',
  'analyzing',
  'generating_thumbnail',
  'cutting',
  'merging',
  'converting',
];
