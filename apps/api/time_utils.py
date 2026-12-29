"""UTC/IST time utilities (India Standard Time has no daylight saving)."""

from datetime import datetime, timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30), name="IST")
UTC = timezone.utc


def ensure_utc(dt: datetime) -> datetime:
    """Return a timezone-aware UTC datetime; reject naive datetimes."""
    if dt.tzinfo is None or dt.utcoffset() is None:
        raise ValueError("Naive datetime is not allowed; pass a timezone-aware datetime.")
    return dt.astimezone(UTC)


def utc_to_ist(dt: datetime) -> datetime:
    """Convert a timezone-aware datetime to IST (+05:30)."""
    return ensure_utc(dt).astimezone(IST)


def format_ist(dt: datetime) -> str:
    """Format a timezone-aware datetime for UI display in IST."""
    return utc_to_ist(dt).strftime("%Y-%m-%d %H:%M:%S IST")
