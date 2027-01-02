"""La IA local, opcional. Nunca ejecuta nada ni decide el diagnóstico: solo contesta."""

from .ollama import MODELS, AiStatus, Ollama, read_status
from .provider import AiError, LLMProvider

__all__ = ["MODELS", "AiError", "AiStatus", "LLMProvider", "Ollama", "read_status"]
