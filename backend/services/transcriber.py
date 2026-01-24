"""Transcription service using OpenAI Whisper API."""

import os
import subprocess
import tempfile
from openai import OpenAI


def extract_audio(video_path: str, output_path: str) -> str:
    """
    Extract audio from video and compress to fit Whisper's 25MB limit.

    Args:
        video_path: Path to source video
        output_path: Path for output audio file

    Returns:
        Path to extracted audio file
    """
    print(f"[DEBUG] Extracting audio from video...")

    # Extract audio as MP3 at 64kbps to keep file size small
    cmd = [
        "ffmpeg",
        "-y",
        "-i", video_path,
        "-vn",  # No video
        "-acodec", "libmp3lame",
        "-ab", "64k",  # Low bitrate to keep under 25MB
        "-ar", "16000",  # 16kHz sample rate (good for speech)
        "-ac", "1",  # Mono
        output_path
    ]

    subprocess.run(cmd, check=True, capture_output=True)

    file_size_mb = os.path.getsize(output_path) / (1024 * 1024)
    print(f"[DEBUG] Audio extracted: {file_size_mb:.1f}MB")

    return output_path


def transcribe_video(filepath: str) -> dict:
    """
    Transcribe a video file using OpenAI Whisper API.

    Args:
        filepath: Path to the video file

    Returns:
        dict with 'text' (full transcript) and 'segments' (timestamped segments)
    """
    client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

    # Extract audio to temp file (Whisper has 25MB limit)
    video_dir = os.path.dirname(filepath)
    audio_path = os.path.join(video_dir, "temp-audio.mp3")
    extract_audio(filepath, audio_path)

    print(f"[DEBUG] Sending audio to Whisper API...")

    with open(audio_path, "rb") as audio_file:
        response = client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file,
            response_format="verbose_json",
            timestamp_granularities=["segment"]
        )

    # Clean up temp audio file
    if os.path.exists(audio_path):
        os.remove(audio_path)

    segments = []
    for segment in response.segments:
        segments.append({
            "start": segment.start,
            "end": segment.end,
            "text": segment.text
        })

    full_text = response.text
    word_count = len(full_text.split())

    print(f"[DEBUG] Transcription complete: {word_count} words")

    return {
        "text": full_text,
        "segments": segments
    }


def format_transcript_with_timestamps(segments: list) -> str:
    """
    Format transcript segments into a readable string with timestamps.

    Args:
        segments: List of segment dicts with 'start', 'end', 'text'

    Returns:
        Formatted transcript string
    """
    lines = []
    for segment in segments:
        start_time = format_seconds_to_mmss(segment["start"])
        end_time = format_seconds_to_mmss(segment["end"])
        text = segment["text"].strip()
        lines.append(f"[{start_time} - {end_time}] {text}")

    return "\n".join(lines)


def format_seconds_to_mmss(seconds: float) -> str:
    """Convert seconds to MM:SS format."""
    minutes = int(seconds // 60)
    secs = int(seconds % 60)
    return f"{minutes:02d}:{secs:02d}"
