# API Contract - AI Video Clipper MVP

## Overview
This document defines the contract between frontend and backend for the AI Video Clipper MVP.

## Base URL
- Development: `http://localhost:8000`
- Frontend runs on: `http://localhost:3000`

## Endpoints

### 1. Submit Video for Processing
**POST** `/api/process`

**Request Body:**
```json
{
  "youtube_url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

**Response (202 Accepted):**
```json
{
  "job_id": "uuid-string",
  "status": "queued",
  "message": "Video processing started"
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "Invalid YouTube URL"
}
```

---

### 2. Check Processing Status
**GET** `/api/status/{job_id}`

**Response (200 OK):**
```json
{
  "job_id": "uuid-string",
  "status": "processing",
  "current_step": "transcribing",
  "steps": {
    "downloading": "completed",
    "transcribing": "in_progress",
    "analyzing": "pending",
    "clipping": "pending"
  },
  "progress_percent": 35
}
```

**Status Values:**
- `queued` - Job is waiting to start
- `processing` - Job is actively being processed
- `completed` - All clips are ready
- `failed` - Processing failed

**Step Values:**
- `downloading` - Downloading video from YouTube
- `transcribing` - Extracting transcript via Whisper
- `analyzing` - LLM identifying viral moments
- `clipping` - FFmpeg cutting and cropping clips

**Error Response (404 Not Found):**
```json
{
  "error": "Job not found"
}
```

---

### 3. Get Completed Clips
**GET** `/api/clips/{job_id}`

**Response (200 OK):**
```json
{
  "job_id": "uuid-string",
  "status": "completed",
  "video_title": "Original Video Title",
  "clips": [
    {
      "clip_id": "clip-1",
      "start_time": "02:34",
      "end_time": "03:04",
      "quote": "The key insight here is...",
      "reason": "Actionable advice with emotional hook",
      "download_url": "/api/download/uuid-string/clip-1.mp4"
    },
    {
      "clip_id": "clip-2",
      "start_time": "08:12",
      "end_time": "08:42",
      "quote": "Most people don't realize...",
      "reason": "Controversial take that challenges assumptions",
      "download_url": "/api/download/uuid-string/clip-2.mp4"
    },
    {
      "clip_id": "clip-3",
      "start_time": "15:45",
      "end_time": "16:15",
      "quote": "Here's what nobody tells you...",
      "reason": "Surprising insight with quotable one-liner",
      "download_url": "/api/download/uuid-string/clip-3.mp4"
    }
  ]
}
```

**Error Response (404 Not Found):**
```json
{
  "error": "Job not found"
}
```

**Error Response (400 Bad Request - Still Processing):**
```json
{
  "error": "Clips not ready yet",
  "status": "processing",
  "current_step": "analyzing"
}
```

---

### 4. Download Individual Clip
**GET** `/api/download/{job_id}/{clip_filename}`

**Response:** Binary MP4 file stream

**Headers:**
```
Content-Type: video/mp4
Content-Disposition: attachment; filename="clip-1.mp4"
```

---

## CORS Configuration
Backend must allow:
- Origin: `http://localhost:3000`
- Methods: GET, POST, OPTIONS
- Headers: Content-Type

## Polling Strategy
Frontend should poll `/api/status/{job_id}` every 2 seconds while status is `queued` or `processing`.

## File Specifications
- Output format: MP4 (H.264 video, AAC audio)
- Aspect ratio: 9:16 (vertical)
- Duration: 30 seconds
- Crop method: Center crop from 16:9 source
