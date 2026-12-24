"""Open the robotics company plan (startup + schedule, alongside offer_lines.docx)."""

from __future__ import annotations

import logging
import os

from lifecycle_log import append_lifecycle
from paths import resolve_robotics_plan, robotics_plan_required

logger = logging.getLogger(__name__)


def open_robotics_plan() -> dict:
    """Open robotics_company_plan.docx via the OS. Returns a small result dict."""
    path = resolve_robotics_plan()
    if path is None:
        try:
            path = robotics_plan_required()
        except FileNotFoundError as exc:
            logger.error("%s", exc)
            append_lifecycle("robotics plan open failed")
            return {"ok": False, "error": str(exc), "path": None}
    try:
        os.startfile(str(path))  # type: ignore[attr-defined]
        append_lifecycle("opened robotics plan")
        return {"ok": True, "path": str(path)}
    except OSError as exc:
        logger.error("startfile failed: %s", exc)
        append_lifecycle("robotics plan open failed")
        return {"ok": False, "error": str(exc), "path": str(path)}
