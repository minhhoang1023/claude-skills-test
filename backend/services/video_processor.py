"""Video processing service using FFmpeg subprocess for clip cutting and vertical cropping."""

import os
import subprocess


def create_clip(
    source_path: str,
    output_path: str,
    start_seconds: int,
    duration: int = 30
) -> str:
    """
    Create a vertical (9:16) clip from source video using FFmpeg.

    Args:
        source_path: Path to source video file
        output_path: Path for output clip
        start_seconds: Start time in seconds
        duration: Clip duration in seconds (default 30)

    Returns:
        Path to created clip
    """
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    # FFmpeg filter to center crop from 16:9 to 9:16
    # First scale to ensure consistent height, then crop center
    filter_complex = (
        "scale=1920:1080:force_original_aspect_ratio=decrease,"
        "pad=1920:1080:(ow-iw)/2:(oh-ih)/2,"
        "crop=607:1080:656:0,"
        "scale=1080:1920"
    )

    cmd = [
        "ffmpeg",
        "-y",
        "-ss", str(start_seconds),
        "-i", source_path,
        "-t", str(duration),
        "-vf", filter_complex,
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "23",
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        output_path
    ]

    subprocess.run(cmd, check=True, capture_output=True)

    return output_path


def process_clips(
    source_path: str,
    output_dir: str,
    moments: list
) -> list:
    """
    Process multiple clips from source video based on identified moments.

    Args:
        source_path: Path to source video
        output_dir: Directory to save clips
        moments: List of moment dicts with 'start_time' in MM:SS format

    Returns:
        List of clip info dicts with paths and metadata
    """
    clips = []

    for i, moment in enumerate(moments, 1):
        clip_filename = f"clip-{i}.mp4"
        output_path = os.path.join(output_dir, clip_filename)

        start_seconds = parse_mmss_to_seconds(moment["start_time"])

        create_clip(source_path, output_path, start_seconds, duration=30)

        print(f"[DEBUG] Clip {i} created: {output_path}")

        end_seconds = start_seconds + 30
        end_time = format_seconds_to_mmss(end_seconds)

        clips.append({
            "clip_id": f"clip-{i}",
            "start_time": moment["start_time"],
            "end_time": end_time,
            "quote": moment["quote"],
            "reason": moment["reason"],
            "filename": clip_filename
        })

    return clips


def parse_mmss_to_seconds(time_str: str) -> int:
    """Convert MM:SS format to seconds."""
    parts = time_str.split(":")
    if len(parts) == 2:
        minutes, seconds = int(parts[0]), int(parts[1])
        return minutes * 60 + seconds
    return 0


def format_seconds_to_mmss(seconds: int) -> str:
    """Convert seconds to MM:SS format."""
    minutes = seconds // 60
    secs = seconds % 60
    return f"{minutes:02d}:{secs:02d}"


def merge_clips(output_dir: str, clip_filenames: list) -> str:
    """
    Merge multiple clips into a single combined video using FFmpeg concat.

    Args:
        output_dir: Directory containing the clips
        clip_filenames: List of clip filenames to merge (in order)

    Returns:
        Path to the combined clip
    """
    combined_path = os.path.join(output_dir, "combined.mp4")
    concat_list_path = os.path.join(output_dir, "concat_list.txt")

    # Create concat list file for FFmpeg
    # Use just filenames since they're relative to the concat list location
    with open(concat_list_path, "w") as f:
        for filename in clip_filenames:
            f.write(f"file '{filename}'\n")

    # Use FFmpeg concat demuxer to merge clips with hard cuts
    cmd = [
        "ffmpeg",
        "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", concat_list_path,
        "-c", "copy",  # Fast copy without re-encoding
        "-movflags", "+faststart",
        combined_path
    ]

    subprocess.run(cmd, check=True, capture_output=True)

    # Clean up concat list file
    os.remove(concat_list_path)

    print(f"[DEBUG] Combined clip created: {combined_path}")

    return combined_path
