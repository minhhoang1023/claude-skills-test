"""FastAPI application for AI-powered short-form video creator."""

import os
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from services.youtube import extract_video_id, get_transcript, get_video_title, download_video
from services.ai_analyzer import analyze_for_viral_moments
from services.video_processor import cut_clip, merge_clips

app = FastAPI(title="AI Video Creator API", version="1.0.0")

# CORS middleware for localhost:3000
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create downloads folder if not exists
DOWNLOADS_DIR = Path(__file__).parent / "downloads"
DOWNLOADS_DIR.mkdir(exist_ok=True)

# Mount static files for downloads
app.mount("/downloads", StaticFiles(directory=str(DOWNLOADS_DIR)), name="downloads")


# Request/Response models
class TranscriptRequest(BaseModel):
    url: str


class TranscriptResponse(BaseModel):
    video_id: str
    title: str
    transcript: list[dict]


class AnalyzeRequest(BaseModel):
    transcript: list[dict]


class Moment(BaseModel):
    start_time: float
    end_time: float
    quote: str
    reason: str


class AnalyzeResponse(BaseModel):
    moments: list[Moment]


class ProcessRequest(BaseModel):
    video_id: str
    moments: list[Moment]


class ClipInfo(BaseModel):
    url: str
    start_time: float
    end_time: float


class ProcessResponse(BaseModel):
    download_url: str
    clips: list[ClipInfo]


@app.get("/")
async def root():
    return {"message": "AI Video Creator API is running"}


@app.post("/api/transcript", response_model=TranscriptResponse)
async def get_video_transcript(request: TranscriptRequest):
    """Extract transcript from YouTube URL."""
    video_id = extract_video_id(request.url)

    if not video_id:
        raise HTTPException(status_code=400, detail="Invalid YouTube URL")

    try:
        transcript = get_transcript(video_id)
    except Exception as e:
        error_msg = str(e)
        if "No transcript" in error_msg or "TranscriptsDisabled" in error_msg:
            raise HTTPException(status_code=404, detail="No transcript available for this video")
        raise HTTPException(status_code=500, detail=f"Failed to fetch transcript: {error_msg}")

    title = get_video_title(video_id)

    return TranscriptResponse(
        video_id=video_id,
        title=title,
        transcript=transcript
    )


@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze_transcript(request: AnalyzeRequest):
    """Send transcript to Gemini, get viral moments."""
    if not request.transcript:
        raise HTTPException(status_code=400, detail="Transcript is empty")

    try:
        result = analyze_for_viral_moments(request.transcript)
        moments = result.get("moments", [])

        if not moments:
            raise HTTPException(status_code=500, detail="AI did not return any moments")

        return AnalyzeResponse(moments=moments)
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")


@app.post("/api/process", response_model=ProcessResponse)
async def process_video(request: ProcessRequest):
    """Download video, cut clips, merge, return download URL."""
    video_id = request.video_id
    moments = request.moments

    if not moments:
        raise HTTPException(status_code=400, detail="No moments provided")

    # Download the video
    source_video_path = str(DOWNLOADS_DIR / f"source_{video_id}.mp4")

    try:
        download_video(video_id, source_video_path)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to download video: {str(e)}")

    # Cut individual clips
    clip_paths = []
    clip_infos = []

    for i, moment in enumerate(moments):
        clip_filename = f"clip_{i+1}_{video_id}.mp4"
        clip_path = str(DOWNLOADS_DIR / clip_filename)

        try:
            print(f"[VIDEO] Cutting clip {i+1}: {moment.start_time}s - {moment.end_time}s")
            cut_clip(source_video_path, moment.start_time, moment.end_time, clip_path)
            clip_paths.append(clip_path)
            clip_infos.append(ClipInfo(
                url=f"/downloads/{clip_filename}",
                start_time=moment.start_time,
                end_time=moment.end_time
            ))
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to cut clip {i+1}: {str(e)}")

    # Merge all clips
    final_filename = f"final_{video_id}.mp4"
    final_path = str(DOWNLOADS_DIR / final_filename)

    try:
        merge_clips(clip_paths, final_path)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to merge clips: {str(e)}")

    print(f"[VIDEO] Final video ready: {final_path}")

    return ProcessResponse(
        download_url=f"/downloads/{final_filename}",
        clips=clip_infos
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
