import os
import uuid
import asyncio
from typing import Dict, Optional
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from dotenv import load_dotenv

from services.youtube import is_valid_youtube_url, download_video
from services.transcriber import transcribe_video, get_transcript_with_timestamps
from services.analyzer import analyze_transcript
from services.video_processor import process_video

load_dotenv()

# In-memory job storage
jobs: Dict[str, dict] = {}

# Semaphore to limit concurrent jobs
job_semaphore = asyncio.Semaphore(3)

# Downloads directory
DOWNLOADS_DIR = os.path.join(os.path.dirname(__file__), 'downloads')
os.makedirs(DOWNLOADS_DIR, exist_ok=True)


class ProcessRequest(BaseModel):
    youtube_url: str


class JobStatus(BaseModel):
    job_id: str
    status: str
    progress: Optional[dict] = None
    result: Optional[dict] = None
    error: Optional[str] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("[Main] Vibe Cut API starting up...")
    yield
    print("[Main] Vibe Cut API shutting down...")


app = FastAPI(
    title="Vibe Cut API",
    description="AI-powered viral clip generator",
    version="0.1.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


def update_job_status(job_id: str, status: str, step: str = None, percent: int = 0,
                      result: dict = None, error: str = None):
    """Update job status in memory."""
    jobs[job_id] = {
        "job_id": job_id,
        "status": status,
        "progress": {"step": step, "percent": percent} if step else None,
        "result": result,
        "error": error
    }
    print(f"[Main] Job {job_id}: {status} - {step} ({percent}%)")


async def process_video_job(job_id: str, youtube_url: str):
    """Background task to process video."""
    async with job_semaphore:
        try:
            # Step 1: Download (0-20%)
            update_job_status(job_id, "processing", "downloading", 10)
            video_path, video_info = await asyncio.to_thread(
                download_video, youtube_url, DOWNLOADS_DIR
            )
            update_job_status(job_id, "processing", "downloading", 20)

            # Step 2: Transcribe (20-40%)
            update_job_status(job_id, "processing", "transcribing", 30)
            transcript = await asyncio.to_thread(transcribe_video, video_path)
            transcript_text = get_transcript_with_timestamps(transcript)
            update_job_status(job_id, "processing", "transcribing", 40)

            # Step 3: Analyze with Claude (40-60%)
            update_job_status(job_id, "processing", "analyzing", 50)
            moments = await asyncio.to_thread(analyze_transcript, transcript_text)
            update_job_status(job_id, "processing", "analyzing", 60)

            # Step 4-5: Cut and merge (60-90%)
            update_job_status(job_id, "processing", "cutting", 70)
            update_job_status(job_id, "processing", "merging", 80)

            # Step 6: Convert to vertical (90-100%)
            update_job_status(job_id, "processing", "converting", 90)
            final_path = await asyncio.to_thread(
                process_video, video_path, moments, DOWNLOADS_DIR, job_id
            )
            update_job_status(job_id, "processing", "converting", 100)

            # Complete
            update_job_status(
                job_id,
                "completed",
                result={
                    "download_url": f"/api/download/{job_id}",
                    "moments": moments
                }
            )
            print(f"[Main] Job {job_id} completed successfully!")

        except ValueError as e:
            print(f"[Main] Job {job_id} failed: {e}")
            update_job_status(job_id, "failed", error=str(e))
        except Exception as e:
            print(f"[Main] Job {job_id} error: {e}")
            update_job_status(job_id, "failed", error=f"Processing failed: {str(e)}")


@app.post("/api/process", status_code=202)
async def start_processing(request: ProcessRequest, background_tasks: BackgroundTasks):
    """Start processing a YouTube video."""
    print(f"[Main] Received request for: {request.youtube_url}")

    # Validate URL
    if not is_valid_youtube_url(request.youtube_url):
        raise HTTPException(status_code=400, detail="Invalid YouTube URL")

    # Create job
    job_id = str(uuid.uuid4())[:8]
    update_job_status(job_id, "processing", "downloading", 0)

    # Start background processing
    background_tasks.add_task(process_video_job, job_id, request.youtube_url)

    return {
        "job_id": job_id,
        "status": "processing",
        "message": "Processing started"
    }


@app.get("/api/status/{job_id}")
async def get_status(job_id: str):
    """Get job status."""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    return jobs[job_id]


@app.get("/api/download/{job_id}")
async def download_result(job_id: str):
    """Download processed video."""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    job = jobs[job_id]
    if job["status"] != "completed":
        raise HTTPException(status_code=400, detail="Job not completed")

    file_path = os.path.join(DOWNLOADS_DIR, f"vibecut_{job_id}.mp4")
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(
        file_path,
        media_type="video/mp4",
        filename=f"vibecut_{job_id}.mp4"
    )


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
