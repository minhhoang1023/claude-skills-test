"""YouTube video download service using yt-dlp."""

import os
import yt_dlp


def download_video(url: str, output_dir: str) -> dict:
    """
    Download a YouTube video to the specified directory.

    Args:
        url: YouTube video URL
        output_dir: Directory to save the downloaded video

    Returns:
        dict with 'filepath', 'title', and 'duration'
    """
    print(f"[DEBUG] Starting download for: {url}")

    os.makedirs(output_dir, exist_ok=True)

    output_template = os.path.join(output_dir, "source.%(ext)s")

    ydl_opts = {
        "format": "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
        "outtmpl": output_template,
        "merge_output_format": "mp4",
        "quiet": True,
        "no_warnings": True,
        # Retry on transient errors (403, network issues)
        "retries": 3,
        "fragment_retries": 3,
        # Use smaller format if best fails
        "format_sort": ["res:1080", "ext:mp4:m4a"],
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=True)
        title = info.get("title", "Unknown")
        duration = info.get("duration", 0)

        filepath = os.path.join(output_dir, "source.mp4")

        print(f"[DEBUG] Download complete: {filepath}")

        return {
            "filepath": filepath,
            "title": title,
            "duration": duration
        }


def validate_youtube_url(url: str) -> bool:
    """
    Validate if the given URL is a valid YouTube URL.

    Args:
        url: URL to validate

    Returns:
        True if valid YouTube URL, False otherwise
    """
    valid_patterns = [
        "youtube.com/watch",
        "youtu.be/",
        "youtube.com/shorts/",
    ]
    return any(pattern in url for pattern in valid_patterns)
