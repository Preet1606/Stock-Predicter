"""Zero-cost deterministic fallback adapter (active when no AI provider is configured)."""

from __future__ import annotations

from typing import Any

from ai_layer.base import AIResult, AIUsage, LLMAdapter, VisionAdapter


class DeterministicFallbackAdapter(LLMAdapter, VisionAdapter):
    """Returns structured facts without LLM calls or external API costs."""

    def generate_structured(
        self,
        prompt: str,
        computed_facts: dict[str, Any],
        untrusted_context: list[str] | None = None,
    ) -> AIResult:
        return AIResult(
            ok=True,
            payload={
                "mode": "deterministic_fallback",
                "summary": "AI commentary provider is not configured. Showing verified computed data only.",
                "facts": computed_facts,
            },
            usage=AIUsage(provider="deterministic_fallback", model="none", cost_inr=0.0),
            warnings=["No external AI provider configured; using zero-cost fallback."],
        )

    def describe_chart(self, image_bytes: bytes, prompt: str) -> AIResult:
        return AIResult(
            ok=True,
            payload={
                "mode": "deterministic_fallback",
                "observations": [],
                "note": "Vision model not configured; computed OHLCV studies are the source of truth.",
            },
            usage=AIUsage(provider="deterministic_fallback", model="none", cost_inr=0.0),
            warnings=["Chart vision commentary skipped (no vision provider configured)."],
        )
