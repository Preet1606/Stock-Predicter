"""Pluggable market data provider interface (Phase 3 will add FixtureDataProvider)."""

from __future__ import annotations

from abc import ABC, abstractmethod
from datetime import datetime
from typing import Any


class DataProvider(ABC):
    """Abstract contract for recorded fixtures, broker APIs, or authorised vendors."""

    @abstractmethod
    def search_instruments(self, query: str) -> list[dict[str, Any]]:
        raise NotImplementedError

    @abstractmethod
    def get_candles(
        self,
        symbol: str,
        timeframe: str,
        start_utc: datetime,
        end_utc: datetime,
    ) -> list[dict[str, Any]]:
        raise NotImplementedError

    @abstractmethod
    def get_corporate_actions(self, symbol: str) -> list[dict[str, Any]]:
        raise NotImplementedError

    @abstractmethod
    def get_financials(self, symbol: str) -> list[dict[str, Any]]:
        raise NotImplementedError

    @abstractmethod
    def get_filings_and_news(self, symbol: str, since_utc: datetime) -> list[dict[str, Any]]:
        raise NotImplementedError

    @abstractmethod
    def get_market_context(self, as_of_utc: datetime) -> dict[str, Any]:
        raise NotImplementedError
