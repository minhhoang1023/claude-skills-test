import whisper
import os
from typing import List, Dict

# Load model once at module level
_model = None

def get_model():
    """Lazy load Whisper model."""
    global _model
    if _model is None:
        print("[Transcriber] Loading Whisper base model...")
        _model = whisper.load_model("base")
        print("[Transcriber] Model loaded successfully")
    return _model

def format_timestamp(seconds: float) -> str:
    """Convert seconds to HH:MM:SS format."""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}"

def transcribe_video(video_path: str) -> Dict:
    """
    Transcribe video audio using Whisper.
    Returns dict with full text and segments with timestamps.
    """
    print(f"[Transcriber] Starting transcription: {video_path}")

    model = get_model()

    # Transcribe with word-level timestamps
    result = model.transcribe(
        video_path,
        language="en",
        verbose=False
    )

    # Format segments with timestamps
    segments = []
    for segment in result.get('segments', []):
        segments.append({
            'start': segment['start'],
            'end': segment['end'],
            'start_formatted': format_timestamp(segment['start']),
            'end_formatted': format_timestamp(segment['end']),
            'text': segment['text'].strip()
        })

    transcript = {
        'text': result.get('text', ''),
        'segments': segments,
        'language': result.get('language', 'en')
    }

    print(f"[Transcriber] Transcription complete: {len(segments)} segments")
    return transcript

def get_transcript_with_timestamps(transcript: Dict) -> str:
    """Format transcript with timestamps for LLM analysis."""
    lines = []
    for seg in transcript['segments']:
        lines.append(f"[{seg['start_formatted']} - {seg['end_formatted']}] {seg['text']}")
    return "\n".join(lines)
