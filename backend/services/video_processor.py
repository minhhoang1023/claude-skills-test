import os
import subprocess
import ffmpeg
from typing import List, Dict

def timestamp_to_seconds(timestamp: str) -> float:
    """Convert HH:MM:SS to seconds."""
    parts = timestamp.split(':')
    if len(parts) == 3:
        h, m, s = parts
        return int(h) * 3600 + int(m) * 60 + float(s)
    elif len(parts) == 2:
        m, s = parts
        return int(m) * 60 + float(s)
    return float(parts[0])

def cut_segment(input_path: str, output_path: str, start_time: str, end_time: str) -> str:
    """Cut a segment from video."""
    print(f"[VideoProcessor] Cutting segment: {start_time} -> {end_time}")

    start_sec = timestamp_to_seconds(start_time)
    end_sec = timestamp_to_seconds(end_time)
    duration = end_sec - start_sec

    cmd = [
        'ffmpeg', '-y',
        '-ss', str(start_sec),
        '-i', input_path,
        '-t', str(duration),
        '-c:v', 'libx264',
        '-c:a', 'aac',
        '-preset', 'fast',
        output_path
    ]

    subprocess.run(cmd, check=True, capture_output=True)
    print(f"[VideoProcessor] Segment saved: {output_path}")
    return output_path

def merge_videos(input_paths: List[str], output_path: str) -> str:
    """Merge multiple video segments into one."""
    print(f"[VideoProcessor] Merging {len(input_paths)} segments")

    # Create concat file
    concat_file = output_path.replace('.mp4', '_concat.txt')
    with open(concat_file, 'w') as f:
        for path in input_paths:
            f.write(f"file '{os.path.abspath(path)}'\n")

    cmd = [
        'ffmpeg', '-y',
        '-f', 'concat',
        '-safe', '0',
        '-i', concat_file,
        '-c:v', 'libx264',
        '-c:a', 'aac',
        '-preset', 'fast',
        output_path
    ]

    subprocess.run(cmd, check=True, capture_output=True)

    # Cleanup concat file
    os.remove(concat_file)

    print(f"[VideoProcessor] Merged video saved: {output_path}")
    return output_path

def convert_to_vertical(input_path: str, output_path: str) -> str:
    """Convert video to 9:16 vertical format (center crop)."""
    print(f"[VideoProcessor] Converting to 9:16 vertical")

    # Get video dimensions
    probe = ffmpeg.probe(input_path)
    video_stream = next(s for s in probe['streams'] if s['codec_type'] == 'video')
    width = int(video_stream['width'])
    height = int(video_stream['height'])

    # Calculate crop dimensions for 9:16
    target_ratio = 9 / 16
    current_ratio = width / height

    if current_ratio > target_ratio:
        # Video is wider, crop sides
        new_width = int(height * target_ratio)
        crop_x = (width - new_width) // 2
        crop_filter = f"crop={new_width}:{height}:{crop_x}:0"
    else:
        # Video is taller, crop top/bottom
        new_height = int(width / target_ratio)
        crop_y = (height - new_height) // 2
        crop_filter = f"crop={width}:{new_height}:0:{crop_y}"

    # Apply crop and scale to 1080x1920
    cmd = [
        'ffmpeg', '-y',
        '-i', input_path,
        '-vf', f"{crop_filter},scale=1080:1920",
        '-c:v', 'libx264',
        '-c:a', 'aac',
        '-preset', 'fast',
        output_path
    ]

    subprocess.run(cmd, check=True, capture_output=True)
    print(f"[VideoProcessor] Vertical video saved: {output_path}")
    return output_path

def process_video(
    input_path: str,
    moments: List[Dict],
    output_dir: str,
    job_id: str
) -> str:
    """
    Full video processing pipeline:
    1. Cut segments for each moment
    2. Merge segments
    3. Convert to vertical
    4. Cleanup temp files
    """
    print(f"[VideoProcessor] Starting full processing for job: {job_id}")

    os.makedirs(output_dir, exist_ok=True)

    # Step 1: Cut segments
    segment_paths = []
    for i, moment in enumerate(moments):
        segment_path = os.path.join(output_dir, f"{job_id}_segment_{i}.mp4")
        cut_segment(input_path, segment_path, moment['start_time'], moment['end_time'])
        segment_paths.append(segment_path)

    # Step 2: Merge segments
    merged_path = os.path.join(output_dir, f"{job_id}_merged.mp4")
    merge_videos(segment_paths, merged_path)

    # Step 3: Convert to vertical
    final_path = os.path.join(output_dir, f"vibecut_{job_id}.mp4")
    convert_to_vertical(merged_path, final_path)

    # Step 4: Cleanup temp files
    print("[VideoProcessor] Cleaning up temporary files")
    for path in segment_paths:
        if os.path.exists(path):
            os.remove(path)
    if os.path.exists(merged_path):
        os.remove(merged_path)
    if os.path.exists(input_path):
        os.remove(input_path)

    print(f"[VideoProcessor] Processing complete: {final_path}")
    return final_path
