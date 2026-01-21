"""YouTube utilities for video ID extraction, transcript fetching, and video download."""

import re
from typing import Optional
from youtube_transcript_api import YouTubeTranscriptApi
import yt_dlp


def extract_video_id(url: str) -> Optional[str]:
    """
    Parse video ID from various YouTube URL formats.
    Supports: youtube.com/watch?v=, youtu.be/, youtube.com/embed/, etc.
    """
    patterns = [
        r'(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})',
        r'(?:youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})',
    ]

    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)

    # Check if the input is already a video ID (11 characters)
    if re.match(r'^[a-zA-Z0-9_-]{11}$', url):
        return url

    return None


def get_transcript(video_id: str) -> list[dict]:
    """
    Fetch transcript with timestamps using youtube-transcript-api.
    Returns list of segments with text, start time, and duration.
    """
    print(f"[TRANSCRIPT] Fetching transcript for video: {video_id}")

    try:
        transcript_list = YouTubeTranscriptApi.get_transcript(video_id)
        print(f"[TRANSCRIPT] Got {len(transcript_list)} segments")
        return transcript_list
    except Exception as e:
        print(f"[TRANSCRIPT] Error fetching transcript: {e}")
        raise


def get_video_title(video_id: str) -> str:
    """Fetch video title using yt-dlp."""
    ydl_opts = {
        'quiet': True,
        'no_warnings': True,
        'extract_flat': True,
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(f"https://www.youtube.com/watch?v={video_id}", download=False)
            return info.get('title', 'Unknown Title')
    except Exception as e:
        print(f"[YOUTUBE] Error fetching title: {e}")
        return 'Unknown Title'


def download_video(video_id: str, output_path: str) -> str:
    """
    Download video using yt-dlp at 720p quality.
    Returns the path to the downloaded file.
    """
    print(f"[VIDEO] Downloading video {video_id}...")

    ydl_opts = {
        'format': 'bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best',
        'outtmpl': output_path,
        'quiet': False,
        'no_warnings': False,
        'merge_output_format': 'mp4',
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([f"https://www.youtube.com/watch?v={video_id}"])

        # yt-dlp may add extension, check for the actual file
        if not output_path.endswith('.mp4'):
            output_path = output_path + '.mp4'

        print(f"[VIDEO] Download complete: {output_path}")
        return output_path
    except Exception as e:
        print(f"[VIDEO] Error downloading video: {e}")
        raise
