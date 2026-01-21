# AI Video Clipper

An AI-powered tool that transforms YouTube videos into viral short-form clips for TikTok and Reels.

## Features

- **YouTube URL Input**: Paste any YouTube video URL
- **Transcript Analysis**: Automatically extracts and analyzes video transcripts
- **AI-Powered Viral Detection**: Uses Gemini AI to identify the most engaging moments
- **Automatic Clipping**: Cuts and merges clips into a downloadable video
- **Sleek UI**: Modern, dark-themed interface

## Architecture

```
├── frontend/          # Next.js 14 + React + Tailwind
│   ├── app/          # App Router pages
│   ├── components/   # React components
│   └── lib/          # API client
│
├── backend/          # Python + FastAPI
│   ├── main.py       # API endpoints
│   └── services/     # Business logic
│       ├── youtube.py        # Transcript & video download
│       ├── ai_analyzer.py    # Gemini integration
│       └── video_processor.py # FFmpeg video cutting
```

## Prerequisites

- Node.js 18+
- Python 3.11+
- FFmpeg installed on system
- Gemini API key

## Setup

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create `.env` file in project root with:
```
GEMINI_API_KEY=your_api_key_here
```

Run the backend:
```bash
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

## Usage

1. Open the app in your browser
2. Paste a YouTube video URL
3. Wait for the AI to analyze and identify viral moments
4. Preview the generated clips
5. Download the final merged video

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/transcript` | POST | Extract transcript from YouTube URL |
| `/api/analyze` | POST | Analyze transcript for viral moments |
| `/api/process` | POST | Download, cut, and merge video clips |

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Python, FastAPI, yt-dlp, moviepy
- **AI**: Google Gemini API

## Output

- Final video: ~30-36 seconds total
- Format: MP4
- Contains 3 viral moments stitched together

---

Built with Claude Code
