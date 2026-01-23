import os
import json
import anthropic
from typing import List, Dict
from dotenv import load_dotenv

load_dotenv()

def analyze_transcript(transcript_text: str) -> List[Dict]:
    """
    Use Claude to identify the 3 most viral-worthy moments.
    Returns list of moments with start_time, end_time, and reason.
    """
    print("[Analyzer] Starting Claude analysis...")

    client = anthropic.Anthropic(
        api_key=os.getenv("ANTHROPIC_API_KEY")
    )

    prompt = f"""Analyze this video transcript and identify the 3 most viral-worthy moments for short-form content (TikTok/Reels).

Look for:
- Surprising or shocking statements
- Controversial takes or hot opinions
- Emotional peaks (excitement, humor, passion)
- Quotable insights or wisdom
- Unexpected twists or revelations
- Funny moments

Each moment should be approximately 10 seconds long.

TRANSCRIPT:
{transcript_text}

Return ONLY a JSON array with exactly 3 moments. Each moment must have:
- start_time: timestamp in HH:MM:SS format
- end_time: timestamp in HH:MM:SS format (approximately 10 seconds after start)
- reason: brief explanation of why this moment is viral-worthy

Example format:
[
  {{"start_time": "00:02:15", "end_time": "00:02:25", "reason": "Controversial opinion about AI that would spark debate"}},
  {{"start_time": "00:05:42", "end_time": "00:05:52", "reason": "Emotional story with unexpected twist"}},
  {{"start_time": "00:12:08", "end_time": "00:12:18", "reason": "Quotable insight that's highly shareable"}}
]

Return ONLY the JSON array, no other text."""

    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        messages=[
            {"role": "user", "content": prompt}
        ]
    )

    response_text = message.content[0].text.strip()
    print(f"[Analyzer] Claude response: {response_text[:200]}...")

    # Parse JSON response
    try:
        # Try to extract JSON if wrapped in markdown
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0]
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0]

        moments = json.loads(response_text.strip())

        if not isinstance(moments, list) or len(moments) != 3:
            raise ValueError("Expected exactly 3 moments")

        print(f"[Analyzer] Identified {len(moments)} viral moments")
        return moments

    except (json.JSONDecodeError, ValueError) as e:
        print(f"[Analyzer] Error parsing response: {e}")
        raise ValueError(f"Failed to parse Claude response: {e}")
