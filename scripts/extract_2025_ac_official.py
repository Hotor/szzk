#!/usr/bin/env python3
"""兼容入口：请优先使用 scripts/extract_ac_official.py"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from extract_ac_official import extract_year  # noqa: E402

if __name__ == "__main__":
    extract_year(2025)
