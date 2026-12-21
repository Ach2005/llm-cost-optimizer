
import json
import os

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from google import genai
from google.genai import types
from pydantic import ValidationError

from schemas import IntakeResponse


load_dotenv()

app = Flask(__name__)

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:5173",
                "http://127.0.0.1:5173",
            ]
        }
    },
)

limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=[],
    storage_uri="memory://",
)

MAX_DESCRIPTION_LENGTH = 4000

SYSTEM_PROMPT = """
You are Meterline, an assistant that converts descriptions of
LLM application workloads into structured JSON data.

Rules:
1. Extract only information supported by the user's description.
2. Never invent usage volumes, token counts, or model selections.
3. Select models only from the supplied model catalogue.
4. If a numeric value is missing, use zero as a temporary
   placeholder and include its field name in inferred_fields.
5. All percentage shares must be decimal fractions from 0 to 1.
6. Cache hit share plus cache write share must not exceed
   repeated prefix share. If they conflict, set conflicting
   cache values to zero and flag them for review.
7. Map tasks to: chat, classification, summarization,
   code-generation, rag, agentic.
8. Map quality to: frontier, good-enough, cheapest.
9. If the description is ambiguous, set clarification_needed
   to true and provide a short clarification_question.
10. Return ONLY valid JSON. Do not use Markdown or code fences.

Required JSON structure:
{
  "workloads": [
    {
      "provider": "google",
      "model_id": "model-id-from-catalogue",
      "model_name": "Exact model name from catalogue",
      "monthly_requests": 0,
      "avg_input_tokens": 0,
      "avg_output_tokens": 0,
      "task_type": "chat",
      "quality_requirement": "good-enough",
      "repeated_prefix_share": 0.0,
      "cache_hit_share": 0.0,
      "cache_write_share": 0.0,
      "batch_eligible_share": 0.0,
      "inferred_fields": []
    }
  ],
  "clarification_needed": false,
  "clarification_question": null
}

Return between 1 and 10 workload entries.
"""


def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        return None

    return genai.Client(api_key=api_key)


@app.get("/api/health")
def health():
    return jsonify({
        "status": "ok",
        "service": "meterline-backend",
    }), 200


@app.post("/api/intake")
@limiter.limit("10 per minute")
def intake():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Request body must be a JSON object.",
        }), 400

    description = data.get("description")
    allowed_models = data.get("allowed_models")

    if not isinstance(description, str) or not description.strip():
        return jsonify({
            "error": "A workload description is required.",
        }), 400

    description = description.strip()

    if len(description) > MAX_DESCRIPTION_LENGTH:
        return jsonify({
            "error": (
                f"Description must not exceed "
                f"{MAX_DESCRIPTION_LENGTH} characters."
            ),
        }), 400

    if not isinstance(allowed_models, list) or not allowed_models:
        return jsonify({
            "error": "A valid model catalogue is required.",
        }), 400

    if len(allowed_models) > 100:
        return jsonify({
            "error": "Too many models supplied.",
        }), 400

    for model in allowed_models:
        if (
            not isinstance(model, dict)
            or not isinstance(model.get("id"), str)
            or not isinstance(model.get("name"), str)
            or not isinstance(model.get("provider"), str)
        ):
            return jsonify({
                "error": "The supplied model catalogue is invalid.",
            }), 400

    client = get_gemini_client()

    if client is None:
        return jsonify({
            "error": (
                "AI intake is unavailable because the API key "
                "is not configured."
            ),
            "fallback": "manual",
        }), 503

    prompt = f"""
{SYSTEM_PROMPT}

Available model catalogue:
{json.dumps(allowed_models, ensure_ascii=True)}

User workload description:
{description}
"""

    try:
        response = client.models.generate_content(
            model=os.getenv(
                "GEMINI_MODEL",
                "gemini-2.5-flash",
            ),
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0,
            ),
        )

        if not response.text:
            return jsonify({
                "error": "Gemini returned an empty response.",
                "fallback": "manual",
            }), 502

        # Parse the JSON returned by Gemini.
        raw_result = json.loads(response.text)

        # Validate the parsed JSON on our backend.
        result = IntakeResponse.model_validate(raw_result)

        # Confirm that every selected model exists in the catalogue.
        allowed_model_ids = {
            model["id"]: model
            for model in allowed_models
        }

        for workload in result.workloads:
            selected_model = allowed_model_ids.get(
                workload.model_id
            )

            if selected_model is None:
                return jsonify({
                    "error": (
                        "AI selected a model outside "
                        "the supplied catalogue."
                    ),
                    "fallback": "manual",
                }), 422

            if (
                workload.provider != selected_model["provider"]
                or workload.model_name != selected_model["name"]
            ):
                return jsonify({
                    "error": (
                        "AI returned inconsistent model information."
                    ),
                    "fallback": "manual",
                }), 422

        return jsonify(result.model_dump()), 200

    except (json.JSONDecodeError, ValidationError):
        app.logger.warning(
            "Gemini returned invalid JSON or failed schema validation."
        )
        return jsonify({
            "error": "AI returned invalid workload data.",
            "fallback": "manual",
        }), 422

    except Exception:
        app.logger.exception("Gemini intake request failed.")
        return jsonify({
            "error": (
                "AI intake failed. Please use the manual form."
            ),
            "fallback": "manual",
        }), 502


@app.errorhandler(429)
def rate_limit_exceeded(error):
    return jsonify({
        "error": "Too many requests. Please try again later.",
    }), 429


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False,
    )
