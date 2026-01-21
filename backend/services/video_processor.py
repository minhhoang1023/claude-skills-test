"""Video processing utilities for cutting and merging clips."""

from moviepy.editor import VideoFileClip, concatenate_videoclips


def cut_clip(video_path: str, start_time: float, end_time: float, output_path: str) -> str:
    """
    Cut a segment from the video using moviepy.
    Returns the path to the output clip.
    """
    print(f"[VIDEO] Cutting clip: {start_time}s - {end_time}s")

    try:
        with VideoFileClip(video_path) as video:
            clip = video.subclip(start_time, end_time)
            clip.write_videofile(
                output_path,
                codec="libx264",
                audio_codec="aac",
                temp_audiofile="temp-audio.m4a",
                remove_temp=True,
                logger=None  # Suppress moviepy progress bar
            )

        print(f"[VIDEO] Clip saved: {output_path}")
        return output_path
    except Exception as e:
        print(f"[VIDEO] Error cutting clip: {e}")
        raise


def merge_clips(clip_paths: list[str], output_path: str) -> str:
    """
    Concatenate multiple clips into one video.
    Returns the path to the merged video.
    """
    print(f"[VIDEO] Merging {len(clip_paths)} clips...")

    try:
        clips = [VideoFileClip(path) for path in clip_paths]
        final_clip = concatenate_videoclips(clips, method="compose")

        final_clip.write_videofile(
            output_path,
            codec="libx264",
            audio_codec="aac",
            temp_audiofile="temp-audio-merge.m4a",
            remove_temp=True,
            logger=None
        )

        # Close all clips to free resources
        for clip in clips:
            clip.close()
        final_clip.close()

        print(f"[VIDEO] Final video ready: {output_path}")
        return output_path
    except Exception as e:
        print(f"[VIDEO] Error merging clips: {e}")
        raise
