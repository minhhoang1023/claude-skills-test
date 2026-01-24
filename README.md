# AI Video Clipper MVP

An AI-powered tool that transforms long YouTube videos into viral-ready short clips for TikTok, Instagram Reels, and YouTube Shorts.

## Project Overview

### Problem Statement
Technical founders and expert consultants record long-form, high-density video content but struggle to extract short-form clips for social media. Current pain points:
- Human editors lack domain expertise to identify the most insightful moments
- 2-3 day turnaround with multiple revision cycles
- High friction to repurpose content for TikTok/Instagram

### Solution
A minimal web app where users paste a YouTube URL and receive 3 ready-to-post vertical clips (30 seconds, 9:16) featuring the most viral/insightful moments—identified by AI transcript analysis.

### Target User (ICP)
- Technical founders creating thought leadership content
- Consultants/experts with long-form educational videos
- Solo creators who want fast, no-editor workflows

---

## Tech Stack

### Backend (Python)
- **FastAPI** - Async web framework
- **yt-dlp** - YouTube video download
- **OpenAI Whisper API** - Audio transcription
- **OpenAI GPT-4o-mini** - Viral moment identification
- **FFmpeg** - Video cropping and clip cutting

### Frontend (React)
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling

---

## Project Structure

```
claude-skills-test/
├── .env                    # API keys (OPENAI_API_KEY required)
├── API_CONTRACT.md         # Shared API contract between frontend/backend
├── README.md               # This file
├── backend/
│   ├── main.py             # FastAPI app with all endpoints
│   ├── requirements.txt    # Python dependencies
│   ├── downloads/          # Video/clip storage (created at runtime)
│   └── services/
│       ├── __init__.py
│       ├── youtube.py      # YouTube download via yt-dlp
│       ├── transcriber.py  # Whisper API transcription (with audio extraction)
│       ├── analyzer.py     # GPT-4o-mini viral moment analysis
│       └── video_processor.py  # FFmpeg clip cutting
└── frontend/
    ├── package.json
    ├── next.config.js      # API rewrites to backend
    ├── tsconfig.json
    ├── tailwind.config.js  # Purple theme colors
    ├── postcss.config.js
    ├── app/
    │   ├── layout.tsx      # Root layout with logo
    │   ├── page.tsx        # Main page with state management
    │   └── globals.css     # Purple gradient theme
    ├── components/
    │   ├── UrlInput.tsx    # YouTube URL input (Google-style)
    │   ├── ProcessingStatus.tsx  # 4-step progress indicator
    │   └── ClipResults.tsx # Clip cards with download buttons
    └── lib/
        └── api.ts          # Type-safe API client
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/process` | Submit YouTube URL, returns job_id |
| GET | `/api/status/{job_id}` | Check processing status (poll every 2s) |
| GET | `/api/clips/{job_id}` | Get completed clips metadata |
| GET | `/api/download/{job_id}/{filename}` | Download clip MP4 |
| GET | `/health` | Health check |

See `API_CONTRACT.md` for full request/response schemas.

---

## User Flow

1. User pastes YouTube URL in search-style input box
2. Clicks "Create Clips" button
3. UI shows 4-step progress:
   - Downloading video...
   - Extracting transcript...
   - Finding viral moments...
   - Creating clips...
4. When complete, 3 clip cards appear with:
   - Timestamp range
   - Key quote
   - Why it's viral-worthy
   - Download button

---

## What Has Been Implemented

### Backend (100% Complete)
- [x] FastAPI app with all endpoints
- [x] YouTube download via yt-dlp
- [x] Audio extraction from video (to fit Whisper's 25MB limit)
- [x] Whisper API transcription with timestamps
- [x] GPT-4o-mini analysis to identify top 5 viral moments (returns top 3)
- [x] FFmpeg vertical cropping (16:9 → 9:16 center crop)
- [x] 30-second clip cutting
- [x] CORS configuration for frontend
- [x] Background task processing
- [x] Debug logging throughout pipeline

### Frontend (100% Complete)
- [x] Next.js 14 with TypeScript
- [x] Purple gradient theme (redesigned from original blue)
- [x] Logo with "AI Video Clipper" branding
- [x] Hero section with clear value proposition
- [x] Google-style URL input
- [x] 4-step processing status with animations
- [x] Clip results cards with download buttons
- [x] Error handling with retry button
- [x] API client with type definitions
- [x] Responsive design

### Known Issues / Next Steps
- [ ] Chrome browser automation testing was interrupted due to extension connectivity issues
- [ ] Full end-to-end test needs to be completed
- [ ] The transcriber was updated to extract audio first (fix for 25MB Whisper limit) - needs testing

---

## How to Run

### Prerequisites
- Python 3.11+
- Node.js 18+
- FFmpeg installed (`brew install ffmpeg` on macOS)
- OpenAI API key

### Backend

```bash
cd backend

# Create virtual environment (optional)
python -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set environment variable
export OPENAI_API_KEY="your-key-here"
# OR source from .env file:
# export OPENAI_API_KEY=$(grep OPENAI_API_KEY ../.env | cut -d'=' -f2)

# Run server
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run dev server
npm run dev
```

Then open http://localhost:3000

---

## Processing Pipeline

```
YouTube URL
    ↓
yt-dlp (download video + audio)
    ↓
FFmpeg (extract audio as MP3, 64kbps, mono)
    ↓
Whisper API (transcribe with timestamps)
    ↓
GPT-4o-mini (identify top 5 viral moments, return top 3)
    ↓
FFmpeg (for each moment):
  - Center crop 16:9 → 9:16
  - Cut 30-second clip
  - Encode H.264 + AAC
    ↓
Return 3 MP4 clips ready for download
```

---

## LLM Prompt for Viral Moment Detection

```
You are analyzing a video transcript to find viral clip moments for TikTok/Instagram.

Criteria for a "viral moment":
- Controversial or contrarian take
- Surprising insight or "aha" moment
- Quotable one-liner
- Emotional hook (passion, frustration, excitement)
- Concrete, actionable advice

The clips should be from DISTINCT parts of the video (spread out, not overlapping).

Transcript with timestamps:
{transcript}

Return exactly 5 moments as JSON array:
[{"start_time": "MM:SS", "end_time": "MM:SS", "quote": "key phrase", "reason": "why viral", "score": 1-10}]
Order by score descending. We will use top 3.
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | For Whisper transcription and GPT-4o-mini analysis |

The `.env` file in the project root contains:
```
OPENAI_API_KEY=sk-proj-...
ANTHROPIC_API_KEY=sk-ant-...  # Not currently used
GEMINI_API_KEY=...            # Not currently used
```

---

## Design Decisions

1. **Transcript-based viral detection**: Simplest MVP approach. Audio energy analysis can be added later.
2. **Center crop for vertical**: Simple and works for most talking-head content. Face tracking can be added later.
3. **30-second fixed clips**: Standard short-form length. Variable length can be added later.
4. **In-memory job storage**: No database for MVP. Can add Redis/PostgreSQL for production.
5. **Audio extraction before Whisper**: Required because Whisper API has 25MB file limit.

---

## Future Enhancements (Out of Scope for MVP)

- User accounts / authentication
- Captions / subtitles overlay
- Custom clip length selection
- Audio energy analysis for better moment detection
- Face tracking for smart cropping
- Multiple video format support (not just YouTube)
- Direct video upload
- Learning user preferences over time
- Batch processing
- Social media direct posting

---

## Testing the Full Flow

To test end-to-end:

1. Start backend: `cd backend && uvicorn main:app --reload --port 8000`
2. Start frontend: `cd frontend && npm run dev`
3. Open http://localhost:3000
4. Paste a YouTube URL (e.g., `https://www.youtube.com/watch?v=8UYbUsfbBW0`)
5. Click "Create Clips"
6. Wait for processing (can take 2-5 minutes for long videos)
7. Download the generated clips

Monitor backend logs for debug output:
```bash
# If running in background, check the log file
tail -f /path/to/backend/output.log
```

---

## Handoff Notes

The following was in progress when the session ended:

1. **Transcriber fix**: Updated `backend/services/transcriber.py` to extract audio first using FFmpeg before sending to Whisper API. This fixes the 25MB file size limit issue. The server should auto-reload, but this needs testing.

2. **E2E Testing**: Chrome browser automation was attempted but had connectivity issues. Manual testing is recommended to verify the full flow works.

3. **Test Video**: Use `https://www.youtube.com/watch?v=8UYbUsfbBW0` for testing.

4. **Servers**: Both backend (port 8000) and frontend (port 3000) should be running. If not, restart them using the commands above.
