# Vibe Cut API Contract

This document defines the API contract between frontend and backend.

## Base URL
- Development: `http://localhost:8000`

## Endpoints

### 1. Start Processing
**POST** `/api/process`

Request:
```json
{
  "youtube_url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

Response (202 Accepted):
```json
{
  "job_id": "uuid-string",
  "status": "processing",
  "message": "Processing started"
}
```

Error Response (400):
```json
{
  "error": "Invalid YouTube URL"
}
```

### 2. Check Status
**GET** `/api/status/{job_id}`

Response:
```json
{
  "job_id": "uuid-string",
  "status": "processing | completed | failed",
  "progress": {
    "step": "downloading | transcribing | analyzing | cutting | merging | converting",
    "percent": 0-100
  },
  "result": {
    "download_url": "/api/download/{job_id}",
    "moments": [
      {
        "start_time": "00:04:32",
        "end_time": "00:04:42",
        "reason": "Controversial take that would spark debate"
      }
    ]
  },
  "error": "Error message if failed"
}
```

### 3. Download Result
**GET** `/api/download/{job_id}`

Response: Binary MP4 file with headers:
- `Content-Type: video/mp4`
- `Content-Disposition: attachment; filename="vibecut_{job_id}.mp4"`

## Status Flow
```
processing -> completed
processing -> failed
```

## Progress Steps (in order)
1. `downloading` (0-20%)
2. `transcribing` (20-40%)
3. `analyzing` (40-60%)
4. `cutting` (60-80%)
5. `merging` (80-90%)
6. `converting` (90-100%)

## CORS
Backend must allow:
- Origin: `http://localhost:3000`
- Methods: GET, POST, OPTIONS
- Headers: Content-Type
