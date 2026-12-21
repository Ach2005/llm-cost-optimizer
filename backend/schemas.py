
from typing import Literal

from pydantic import BaseModel, Field, model_validator


Provider = Literal[
    "openai",
    "anthropic",
    "google",
    "mistral",
    "deepseek",
    "groq",
    "together",
]

TaskType = Literal[
    "chat",
    "classification",
    "summarization",
    "code-generation",
    "rag",
    "agentic",
]

QualityRequirement = Literal[
    "frontier",
    "good-enough",
    "cheapest",
]

InferredField = Literal[
    "provider",
    "model_id",
    "model_name",
    "monthly_requests",
    "avg_input_tokens",
    "avg_output_tokens",
    "task_type",
    "quality_requirement",
    "repeated_prefix_share",
    "cache_hit_share",
    "cache_write_share",
    "batch_eligible_share",
]


class WorkloadInput(BaseModel):
    provider: Provider
    model_id: str = Field(min_length=1, max_length=100)
    model_name: str = Field(min_length=1, max_length=150)

    monthly_requests: int = Field(ge=0)
    avg_input_tokens: int = Field(ge=0)
    avg_output_tokens: int = Field(ge=0)

    task_type: TaskType
    quality_requirement: QualityRequirement

    repeated_prefix_share: float = Field(ge=0, le=1)
    cache_hit_share: float = Field(ge=0, le=1)
    cache_write_share: float = Field(ge=0, le=1)
    batch_eligible_share: float = Field(ge=0, le=1)

    inferred_fields: list[InferredField] = Field(
        default_factory=list,
        max_length=12,
    )

    @model_validator(mode="after")
    def validate_workload(self):
        if (
            self.cache_hit_share + self.cache_write_share
            > self.repeated_prefix_share + 1e-9
        ):
            raise ValueError(
                "Cache hit and write shares cannot exceed "
                "the repeated prefix share."
            )

        if len(self.inferred_fields) != len(set(self.inferred_fields)):
            raise ValueError(
                "Inferred fields cannot contain duplicates."
            )

        return self


class IntakeResponse(BaseModel):
    workloads: list[WorkloadInput] = Field(
        min_length=1,
        max_length=10,
    )

    clarification_needed: bool = False
    clarification_question: str | None = Field(
        default=None,
        max_length=500,
    )

    @model_validator(mode="after")
    def validate_clarification(self):
        if (
            self.clarification_needed
            and not self.clarification_question
        ):
            raise ValueError(
                "A clarification question is required "
                "when clarification is needed."
            )

        return self
