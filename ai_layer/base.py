"""Provider-independent contracts for LLM and Vision adapters."""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any


@dataclass(frozen=True)
class AIUsage:
    provider: str
    model: str
    tokens_in: int = 0
    tokens_out: int = 0
    cost_inr: float = 0.0


@dataclass(frozen=True)
class AIResult:
    ok: bool
    payload: dict[str, Any]
    usage: AIUsage
    warnings: list[str] = field(default_factory=list)


class LLMAdapter(ABC):
    """Generates schema-validated commentary from computed facts and untrusted text."""

    @abstractmethod
    def generate_structured(
        self,
        prompt: str,
        computed_facts: dict[str, Any],
        untrusted_context: list[str] | None = None,
    ) -> AIResult:
        raise NotImplementedError


class VisionAdapter(ABC):
    """Secondary visual commentary on a rendered chart image."""

    @abstractmethod
    def describe_chart(self, image_bytes: bytes, prompt: str) -> AIResult:
        raise NotImplementedError
