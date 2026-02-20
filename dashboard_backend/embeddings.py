import os
import logging

import torch
from sentence_transformers import SentenceTransformer

logger = logging.getLogger(__name__)

# Prefer GPU when available; allow override via env (e.g. EMBEDDING_DEVICE=cpu for debugging)
def _get_device() -> str:
    requested = os.environ.get("EMBEDDING_DEVICE", "").strip().lower()
    if requested in ("cuda", "gpu"):
        if torch.cuda.is_available():
            return "cuda"
        logger.warning("EMBEDDING_DEVICE=cuda requested but CUDA not available; using CPU")
    if requested == "cpu":
        return "cpu"
    # Auto: use GPU if available
    if torch.cuda.is_available():
        return "cuda"
    return "cpu"


_device = _get_device()
model = SentenceTransformer("all-MiniLM-L6-v2", device=_device)

# Log once at import so you can confirm GPU is used when the backend starts
logger.info(
    "Embedding model loaded on device=%s (CUDA available=%s)",
    _device,
    torch.cuda.is_available(),
)


def get_embedding(text: str):
    return model.encode(text).tolist()
