"""LLM analysis service for identifying viral moments using OpenAI GPT-4o-mini."""

import os
import json
from openai import OpenAI


ANALYSIS_PROMPT = """You are analyzing a video transcript to find viral clip moments for TikTok/Instagram.

Criteria for a "viral moment":
- Controversial or contrarian take
- Surprising insight or "aha" moment
- Quotable one-liner
- Emotional hook (passion, frustration, excitement)
- Concrete, actionable advice

The clips should be from DISTINCT parts of the video (spread out, not overlapping).

Transcript with timestamps:
{transcript}

Return exactly 5 moments as JSON array:
[{{"start_time": "MM:SS", "end_time": "MM:SS", "quote": "key phrase", "reason": "why viral", "score": 1-10}}]
Order by score descending. We will use top 3."""


def analyze_transcript(transcript: str) -> list:
    """
    Analyze transcript to identify viral moments using GPT-4o-mini.

    Args:
        transcript: Formatted transcript with timestamps

    Returns:
        List of top 3 viral moments sorted by score
    """
    client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

    prompt = ANALYSIS_PROMPT.format(transcript=transcript)

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "system",
                "content": "You are a viral content expert. Always respond with valid JSON only, no markdown or extra text."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.7,
        max_tokens=1000
    )

    response_text = response.choices[0].message.content.strip()

    if response_text.startswith("```"):
        lines = response_text.split("\n")
        response_text = "\n".join(lines[1:-1])

    moments = json.loads(response_text)

    moments_sorted = sorted(moments, key=lambda x: x.get("score", 0), reverse=True)

    top_moments = moments_sorted[:3]

    print(f"[DEBUG] LLM analysis complete: {len(moments)} moments found")

    return top_moments


def parse_mmss_to_seconds(time_str: str) -> int:
    """Convert MM:SS format to seconds."""
    parts = time_str.split(":")
    if len(parts) == 2:
        minutes, seconds = int(parts[0]), int(parts[1])
        return minutes * 60 + seconds
    return 0
