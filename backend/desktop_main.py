"""
ZipQR Desktop Backend Entry Point.
Packaged by PyInstaller into api.exe for the Electron sidecar.
"""
import os
import sys

# ---------------------------------------------------------------------------
# PyInstaller --noconsole safety guard (MUST run before importing uvicorn)
# In windowed builds sys.stdout / sys.stderr / sys.stdin are None.
# Uvicorn's DefaultFormatter calls sys.stderr.isatty() at startup, which
# raises: AttributeError: 'NoneType' object has no attribute 'isatty'
# Redirect all three streams to devnull to prevent the crash.
# ---------------------------------------------------------------------------
if sys.stdout is None:
    sys.stdout = open(os.devnull, "w", encoding="utf-8")
if sys.stderr is None:
    sys.stderr = open(os.devnull, "w", encoding="utf-8")
if sys.stdin is None:
    sys.stdin = open(os.devnull, "r", encoding="utf-8")

# Make the 'app' package importable from any script location
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)                    # script inside backend/
sys.path.insert(0, os.path.dirname(BASE_DIR))   # script inside backend/app/

import uvicorn
from app.main import app

if __name__ == "__main__":
    uvicorn.run(
        app,
        host="127.0.0.1",
        port=8000,
        log_level="error",
    )