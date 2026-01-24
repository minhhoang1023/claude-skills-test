"""FastAPI backend for AI Video Clipper MVP."""

import os
import uuid
from typing import Optional
from contextlib import asynccontextmanager
import asyncio
from concurrent.futures import ThreadPoolExecutor

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel

from services.youtube import download_video, validate_youtube_url
from services.transcriber import transcribe_video, format_transcript_with_timestamps
from services.analyzer import analyze_transcript
from services.video_processor import process_clips, merge_clips


# In-memory job storage
jobs: dict = {}

# Thread pool for blocking operations
executor = ThreadPoolExecutor(max_workers=4)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    downloads_dir = os.path.join(os.path.dirname(__file__), "downloads")
    os.makedirs(downloads_dir, exist_ok=True)
    yield
    # Shutdown
    executor.shutdown(wait=False)


app = FastAPI(title="AI Video Clipper API", lifespan=lifespan)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


class ProcessRequest(BaseModel):
    youtube_url: str


class ProcessResponse(BaseModel):
    job_id: str
    status: str
    message: str


class StatusResponse(BaseModel):
    job_id: str
    status: str
    current_step: Optional[str] = None
    steps: dict
    progress_percent: int


class ClipInfo(BaseModel):
    clip_id: str
    start_time: str
    end_time: str
    quote: str
    reason: str
    download_url: str


class ClipsResponse(BaseModel):
    job_id: str
    status: str
    video_title: str
    clips: list[ClipInfo]
    combined_clip_url: Optional[str] = None
    preview_url: Optional[str] = None


def calculate_progress(steps: dict) -> int:
    """Calculate progress percentage based on step statuses."""
    step_weights = {
        "downloading": 25,
        "transcribing": 25,
        "analyzing": 25,
        "clipping": 25
    }
    progress = 0
    for step, weight in step_weights.items():
        if steps.get(step) == "completed":
            progress += weight
        elif steps.get(step) == "in_progress":
            progress += weight // 2
    return progress


def process_video_sync(job_id: str, youtube_url: str):
    """Synchronous video processing pipeline."""
    job = jobs[job_id]
    base_dir = os.path.dirname(__file__)
    job_dir = os.path.join(base_dir, "downloads", job_id)

    try:
        # Step 1: Download
        job["current_step"] = "downloading"
        job["steps"]["downloading"] = "in_progress"

        video_info = download_video(youtube_url, job_dir)
        job["video_title"] = video_info["title"]
        job["source_path"] = video_info["filepath"]
        job["steps"]["downloading"] = "completed"

        # Step 2: Transcribe
        job["current_step"] = "transcribing"
        job["steps"]["transcribing"] = "in_progress"

        transcript_data = transcribe_video(video_info["filepath"])
        formatted_transcript = format_transcript_with_timestamps(transcript_data["segments"])
        job["steps"]["transcribing"] = "completed"

        # Step 3: Analyze
        job["current_step"] = "analyzing"
        job["steps"]["analyzing"] = "in_progress"

        moments = analyze_transcript(formatted_transcript)
        job["steps"]["analyzing"] = "completed"

        # Step 4: Create clips
        job["current_step"] = "clipping"
        job["steps"]["clipping"] = "in_progress"

        clips = process_clips(video_info["filepath"], job_dir, moments)
        job["clips"] = clips

        # Merge all clips into one combined video
        clip_filenames = [clip["filename"] for clip in clips]
        merge_clips(job_dir, clip_filenames)
        job["combined_clip"] = "combined.mp4"

        job["steps"]["clipping"] = "completed"

        # Done
        job["status"] = "completed"
        job["current_step"] = None

    except Exception as e:
        job["status"] = "failed"
        job["error"] = str(e)
        print(f"[ERROR] Job {job_id} failed: {e}")


async def process_video_async(job_id: str, youtube_url: str):
    """Async wrapper to run blocking processing in thread pool."""
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(executor, process_video_sync, job_id, youtube_url)


@app.post("/api/process", response_model=ProcessResponse, status_code=202)
async def submit_video(request: ProcessRequest, background_tasks: BackgroundTasks):
    """Submit a YouTube video for processing."""
    if not validate_youtube_url(request.youtube_url):
        raise HTTPException(status_code=400, detail="Invalid YouTube URL")

    job_id = str(uuid.uuid4())

    jobs[job_id] = {
        "job_id": job_id,
        "status": "queued",
        "current_step": None,
        "steps": {
            "downloading": "pending",
            "transcribing": "pending",
            "analyzing": "pending",
            "clipping": "pending"
        },
        "video_title": None,
        "clips": [],
        "combined_clip": None,
        "error": None
    }

    background_tasks.add_task(process_video_async, job_id, request.youtube_url)

    jobs[job_id]["status"] = "processing"

    return ProcessResponse(
        job_id=job_id,
        status="queued",
        message="Video processing started"
    )


@app.get("/api/status/{job_id}", response_model=StatusResponse)
async def get_status(job_id: str):
    """Get the current processing status of a job."""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    job = jobs[job_id]
    progress = calculate_progress(job["steps"])

    return StatusResponse(
        job_id=job_id,
        status=job["status"],
        current_step=job["current_step"],
        steps=job["steps"],
        progress_percent=progress
    )


@app.get("/api/clips/{job_id}")
async def get_clips(job_id: str):
    """Get the completed clips for a job."""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    job = jobs[job_id]

    if job["status"] != "completed":
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Clips not ready yet",
                "status": job["status"],
                "current_step": job["current_step"]
            }
        )

    clips_with_urls = []
    for clip in job["clips"]:
        clips_with_urls.append(ClipInfo(
            clip_id=clip["clip_id"],
            start_time=clip["start_time"],
            end_time=clip["end_time"],
            quote=clip["quote"],
            reason=clip["reason"],
            download_url=f"/api/download/{job_id}/{clip['filename']}"
        ))

    # Combined clip URLs
    combined_filename = job.get("combined_clip", "combined.mp4")
    combined_url = f"/api/download/{job_id}/{combined_filename}"
    preview_url = f"/api/preview/{job_id}/{combined_filename}"

    return ClipsResponse(
        job_id=job_id,
        status="completed",
        video_title=job["video_title"] or "Unknown",
        clips=clips_with_urls,
        combined_clip_url=combined_url,
        preview_url=preview_url
    )


@app.get("/api/download/{job_id}/{clip_filename}")
async def download_clip(job_id: str, clip_filename: str):
    """Download a specific clip file."""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    base_dir = os.path.dirname(__file__)
    clip_path = os.path.join(base_dir, "downloads", job_id, clip_filename)

    if not os.path.exists(clip_path):
        raise HTTPException(status_code=404, detail="Clip not found")

    return FileResponse(
        clip_path,
        media_type="video/mp4",
        filename=clip_filename,
        headers={"Content-Disposition": f'attachment; filename="{clip_filename}"'}
    )


@app.get("/api/preview/{job_id}/{clip_filename}")
async def preview_clip(job_id: str, clip_filename: str):
    """Stream a clip for inline preview (no download prompt)."""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    base_dir = os.path.dirname(__file__)
    clip_path = os.path.join(base_dir, "downloads", job_id, clip_filename)

    if not os.path.exists(clip_path):
        raise HTTPException(status_code=404, detail="Clip not found")

    return FileResponse(
        clip_path,
        media_type="video/mp4",
        filename=clip_filename
        # No Content-Disposition header = inline playback
    )


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}
