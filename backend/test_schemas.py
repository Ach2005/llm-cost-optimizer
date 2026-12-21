
from pydantic import ValidationError

from schemas import WorkloadInput


data = {
    "provider": "google",
    "model_id": "gemini-test",
    "model_name": "Gemini Test",
    "monthly_requests": 1000,
    "avg_input_tokens": 500,
    "avg_output_tokens": 200,
    "task_type": "chat",
    "quality_requirement": "good-enough",
    "repeated_prefix_share": 0.5,
    "cache_hit_share": 0.2,
    "cache_write_share": 0.1,
    "batch_eligible_share": 0.2,
    "inferred_fields": ["monthly_requests"],
}


# Test 1: Valid workload should be accepted.
workload = WorkloadInput.model_validate(data)
print("PASS: Valid workload accepted:", workload.model_name)


# Test 2: Invalid cache shares should be rejected.
invalid_data = data.copy()
invalid_data["cache_hit_share"] = 0.4
invalid_data["cache_write_share"] = 0.3

try:
    WorkloadInput.model_validate(invalid_data)
    print("FAIL: Invalid cache shares were accepted.")
except ValidationError:
    print("PASS: Invalid cache shares correctly rejected.")


# Test 3: Unknown inferred fields should be rejected.
invalid_data = data.copy()
invalid_data["inferred_fields"] = ["fake_field"]

try:
    WorkloadInput.model_validate(invalid_data)
    print("FAIL: Unknown inferred field was accepted.")
except ValidationError:
    print("PASS: Unknown inferred field correctly rejected.")


# Test 4: Negative requests should be rejected.
invalid_data = data.copy()
invalid_data["monthly_requests"] = -100

try:
    WorkloadInput.model_validate(invalid_data)
    print("FAIL: Negative requests were accepted.")
except ValidationError:
    print("PASS: Negative requests correctly rejected.")
