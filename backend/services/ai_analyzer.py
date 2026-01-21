"""Gemini AI integration for viral moment detection."""

import os
import json
from pathlib import Path
from dotenv import load_dotenv
import google.generativeai as genai

# Load .env from project root (one level up from backend)
env_path = Path(__file__).parent.parent.parent / ".env"
load_dotenv(env_path)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise ValueError(f"GEMINI_API_KEY not found in environment. Checked: {env_path}")

genai.configure(api_key=GEMINI_API_KEY)


def analyze_for_viral_moments(transcript: list[dict]) -> dict:
    """
    Send transcript to Gemini and get viral moments.
    Returns structured data with start_time, end_time, quote, and reason for each moment.
    """
    print("[AI] Sending transcript to Gemini...")

    # Format transcript for the prompt
    formatted_transcript = ""
    for segment in transcript:
        start = segment.get("start", 0)
        text = segment.get("text", "")
        formatted_transcript += f"[{start:.1f}s] {text}\n"

    prompt = f"""Analyze this video transcript and identify exactly 3 viral-worthy moments.
Look for: strong opinions, controversial takes, memorable quotes, surprising insights, emotional peaks.

Each clip should be 10-12 seconds long.

Return JSON array with exactly 3 objects:
{{
  "moments": [
    {{
      "start_time": <float seconds>,
      "end_time": <float seconds>,
      "quote": "<the exact words spoken>",
      "reason": "<why this would go viral>"
    }}
  ]
}}

IMPORTANT: Return ONLY valid JSON, no markdown code blocks, no extra text.

Transcript:
{formatted_transcript}"""

    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)

        # Extract the response text
        response_text = response.text.strip()

        # Remove markdown code blocks if present
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
        response_text = response_text.strip()

        # Parse JSON
        result = json.loads(response_text)
        print(f"[AI] Identified viral moments: {result}")
        return result

    except json.JSONDecodeError as e:
        print(f"[AI] Error parsing Gemini response as JSON: {e}")
        print(f"[AI] Raw response: {response_text}")
        raise ValueError(f"Failed to parse AI response as JSON: {e}")
    except Exception as e:
        print(f"[AI] Error calling Gemini API: {e}")
        raise
