import os
import re
import yt_dlp
from typing import Optional, Tuple

def is_valid_youtube_url(url: str) -> bool:
    """Validate YouTube URL format."""
    patterns = [
        r'^https?://(www\.)?youtube\.com/watch\?v=[\w-]+',
        r'^https?://youtu\.be/[\w-]+',
        r'^https?://(www\.)?youtube\.com/shorts/[\w-]+'
    ]
    return any(re.match(pattern, url) for pattern in patterns)

def get_video_info(url: str) -> dict:
    """Get video metadata without downloading."""
    print(f"[YouTube] Getting video info for: {url}")

    ydl_opts = {
        'quiet': True,
        'no_warnings': True,
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=False)
        return {
            'title': info.get('title', 'Unknown'),
            'duration': info.get('duration', 0),
            'id': info.get('id', '')
        }

def download_video(url: str, output_dir: str, max_duration: int = 3600) -> Tuple[str, dict]:
    """
    Download YouTube video.
    Returns tuple of (file_path, video_info).
    Raises ValueError if video exceeds max_duration.
    """
    print(f"[YouTube] Starting download: {url}")

    # Get info first to check duration
    info = get_video_info(url)
    duration = info.get('duration', 0)

    if duration > max_duration:
        raise ValueError(f"Video duration ({duration}s) exceeds limit ({max_duration}s)")

    print(f"[YouTube] Video duration: {duration}s, title: {info['title']}")

    os.makedirs(output_dir, exist_ok=True)
    output_template = os.path.join(output_dir, '%(id)s.%(ext)s')

    ydl_opts = {
        'format': 'bestvideo[height<=720]+bestaudio/best[height<=720]/bestvideo+bestaudio/best',
        'outtmpl': output_template,
        'merge_output_format': 'mp4',
        'quiet': False,
        'no_warnings': False,
        'postprocessors': [{
            'key': 'FFmpegVideoConvertor',
            'preferedformat': 'mp4',
        }],
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.download([url])
        video_id = info['id']
        output_path = os.path.join(output_dir, f"{video_id}.mp4")

        # Sometimes the extension might be different
        if not os.path.exists(output_path):
            for ext in ['mkv', 'webm', 'mp4']:
                alt_path = os.path.join(output_dir, f"{video_id}.{ext}")
                if os.path.exists(alt_path):
                    output_path = alt_path
                    break

        print(f"[YouTube] Download complete: {output_path}")
        return output_path, info
