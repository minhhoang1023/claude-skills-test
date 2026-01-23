import os
from typing import Dict
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

def format_timestamp(seconds: float) -> str:
    """Convert seconds to HH:MM:SS format."""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}"

def transcribe_video(video_path: str) -> Dict:
    """
    Transcribe video audio using OpenAI Whisper API.
    Returns dict with full text and segments with timestamps.
    """
    print(f"[Transcriber] Starting transcription via OpenAI API: {video_path}")

    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    with open(video_path, "rb") as audio_file:
        result = client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file,
            response_format="verbose_json",
            timestamp_granularities=["segment"]
        )

    print(f"[Transcriber] API response received")

    segments = []
    for segment in getattr(result, 'segments', []) or []:
        segments.append({
            'start': segment.get('start', 0),
            'end': segment.get('end', 0),
            'start_formatted': format_timestamp(segment.get('start', 0)),
            'end_formatted': format_timestamp(segment.get('end', 0)),
            'text': segment.get('text', '').strip()
        })

    transcript = {
        'text': result.text if hasattr(result, 'text') else '',
        'segments': segments,
        'language': getattr(result, 'language', 'en')
    }

    print(f"[Transcriber] Transcription complete: {len(segments)} segments")
    return transcript

def get_transcript_with_timestamps(transcript: Dict) -> str:
    """Format transcript with timestamps for LLM analysis."""
    lines = []
    for seg in transcript['segments']:
        lines.append(f"[{seg['start_formatted']} - {seg['end_formatted']}] {seg['text']}")
    return "\n".join(lines)
