const API_BASE_URL = '/api';

interface SubmitVideoResponse {
  job_id: string;
  status: string;
  message: string;
}

interface StatusResponse {
  job_id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  current_step?: string;
  steps?: {
    downloading: 'pending' | 'in_progress' | 'completed';
    transcribing: 'pending' | 'in_progress' | 'completed';
    analyzing: 'pending' | 'in_progress' | 'completed';
    clipping: 'pending' | 'in_progress' | 'completed';
  };
  progress_percent?: number;
}

interface Clip {
  clip_id: string;
  start_time: string;
  end_time: string;
  quote: string;
  reason: string;
  download_url: string;
}

interface ClipsResponse {
  job_id: string;
  status: string;
  video_title: string;
  clips: Clip[];
  combined_clip_url?: string;
  preview_url?: string;
}

export async function submitVideo(youtubeUrl: string): Promise<SubmitVideoResponse> {
  const response = await fetch(`${API_BASE_URL}/process`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ youtube_url: youtubeUrl }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to submit video');
  }

  return response.json();
}

export async function checkStatus(jobId: string): Promise<StatusResponse> {
  const response = await fetch(`${API_BASE_URL}/status/${jobId}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to check status');
  }

  return response.json();
}

export async function getClips(jobId: string): Promise<ClipsResponse> {
  const response = await fetch(`${API_BASE_URL}/clips/${jobId}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get clips');
  }

  return response.json();
}
