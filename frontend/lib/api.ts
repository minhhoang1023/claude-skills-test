const API_BASE_URL = 'http://localhost:8000'

interface TranscriptSegment {
  text: string
  start: number
  duration: number
}

interface TranscriptResponse {
  video_id: string
  title: string
  transcript: TranscriptSegment[]
}

interface ViralMoment {
  start_time: number
  end_time: number
  quote: string
  reason: string
}

interface AnalyzeResponse {
  moments: ViralMoment[]
}

interface Clip {
  url: string
  quote: string
  reason: string
  start_time: number
  end_time: number
}

interface ProcessResponse {
  download_url: string
  clips: Clip[]
}

export async function submitUrl(url: string): Promise<TranscriptResponse> {
  console.log('[API] Submitting URL:', url)

  const response = await fetch(`${API_BASE_URL}/api/transcript`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch transcript' }))
    throw new Error(error.message || 'Failed to fetch transcript')
  }

  const data = await response.json()
  console.log('[API] Transcript response:', data)
  return data
}

export async function analyzeTranscript(transcript: TranscriptSegment[]): Promise<AnalyzeResponse> {
  console.log('[API] Analyzing transcript with', transcript.length, 'segments')

  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ transcript }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to analyze transcript' }))
    throw new Error(error.message || 'Failed to analyze transcript')
  }

  const data = await response.json()
  console.log('[API] Analysis response:', data)
  return data
}

export async function processVideo(videoId: string, moments: ViralMoment[]): Promise<ProcessResponse> {
  console.log('[API] Processing video:', videoId, 'with', moments.length, 'moments')

  const response = await fetch(`${API_BASE_URL}/api/process`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ video_id: videoId, moments }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to process video' }))
    throw new Error(error.message || 'Failed to process video')
  }

  const data = await response.json()
  console.log('[API] Process response:', data)
  return data
}
