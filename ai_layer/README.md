# AI Layer (`ai_layer/`)

Provider-independent AI & Vision layer, strictly separated from the backend API, frontend UI, and deterministic quant engine.

- **Default mode**: `DeterministicFallbackAdapter` (zero API cost, zero hallucination risk, no API key required).
- **Future pluggable providers**: Gemini, OpenAI, Anthropic, or local Ollama (configured via `.env`).
- **Safety rules**:
  - LLMs never create or alter prices, levels, probabilities, or verdicts.
  - All news and filings are passed inside explicit untrusted-text boundaries (prompt-injection defense).
  - Every LLM response is schema-validated JSON; failures fall back to computed facts only.
