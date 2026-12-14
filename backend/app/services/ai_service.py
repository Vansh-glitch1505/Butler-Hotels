
import os
import json
from pathlib import Path

from dotenv import load_dotenv
from groq import Groq

from app.schemas.ai_actions import GuestAnalysis


# Load environment variables from backend/.env
env_path = Path(__file__).resolve().parent.parent.parent / ".env"
load_dotenv(env_path)


# Initialize Groq client
api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise RuntimeError("GROQ_API_KEY is missing from .env")

client = Groq(api_key=api_key)


# Get model name from environment
MODEL = os.getenv("GROQ_MODEL")

if not MODEL:
    raise RuntimeError("GROQ_MODEL is missing from .env")


def analyze_guest_request(message: str) -> GuestAnalysis:
    """
    Analyze a guest message using Groq.

    Extracts individual housekeeping actions and determines
    whether each action requires human review.

    Returns validated structured actions.
    """

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": """
You are Butler, an AI-powered hotel housekeeping assistant.

Your job is to understand guest requests and extract
actionable housekeeping instructions.

Supported action types:

1. towel_delivery
2. water_delivery
3. do_not_clean
4. cleaning_request
5. maintenance_request
6. human_review

RULES:

- Extract every distinct instruction.
- Never invent quantities or details.
- Preserve the original meaning of the guest's message.
- Do not assume information that the guest has not provided.
- Provide a meaningful description for every action.

HUMAN REVIEW RULES:

- Every action must contain a requires_review boolean.
- Set requires_review to false for clear and specific actions.
- Set requires_review to true if that particular action is
  ambiguous, incomplete, contradictory, or needs clarification.
- Do not send clear actions for review just because another
  action in the same message is unclear.
- Set needs_review to true if the overall message cannot be
  reliably interpreted or no meaningful action can be extracted.
- If an action cannot be handled, use human_review and set
  requires_review to true.
- If human review is needed, explain why using review_reason.
- If no review is needed, set review_reason to null.

IMPORTANT:

A do_not_clean request is an instruction, not a delivery task.
Do not convert it into a room cleaning task.

Return valid JSON using exactly this structure:

{
    "actions": [
        {
            "type": "towel_delivery",
            "details": "Deliver extra towels to the guest",
            "requires_review": false
        },
        {
            "type": "do_not_clean",
            "details": "Skip cleaning for the guest today",
            "requires_review": false
        }
    ],
    "needs_review": false,
    "review_reason": null
}
"""
            },
            {
                "role": "user",
                "content": message
            }
        ],
        response_format={"type": "json_object"},
        temperature=0
    )

    # Extract model response
    result = response.choices[0].message.content

    if not result:
        raise ValueError("Groq returned an empty response")

    # Parse JSON
    parsed_result = json.loads(result)

    # Validate using Pydantic
    validated_result = GuestAnalysis.model_validate(parsed_result)

    return validated_result
