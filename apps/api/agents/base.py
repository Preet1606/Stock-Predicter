"""Standardized typed envelope shared by all 21 runtime in-app analysis agents."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field

AgentStatus = Literal["ok", "partial", "unavailable", "failed"]
Direction = Literal["bullish", "bearish", "neutral", "unavailable"]


class AgentEnvelope(BaseModel):
    agent_name: str
    agent_version: str
    status: AgentStatus
    direction: Direction
    data_time_utc: datetime
    findings: list[str] = Field(default_factory=list)
    evidence: list[dict[str, Any]] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)
    duration_ms: int = 0
