"""Regression: generated messages must appear in the guest message text areas.

Bug fixed 2026-12-09: after Generate, Streamlit kept the stale (empty)
text_area value because the widget is keyed, so the generated message was
ignored and then clobbered back to empty. The fix is ``_sync_message_widget``,
which pushes the generated message into widget state before re-render.
"""

from __future__ import annotations

import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

_ENV = {
    "PAYMENTS_DISABLED": "1",
    "PAYSTACK_SECRET_KEY": "",
    "LLM_PROVIDER": "deepseek",
    "DEEPSEEK_API_KEY": "",
    "LLM_API_KEY": "",
    "OPENAI_API_KEY": "",
    "NGPT_API_KEY": "",
}


def _fake_generate(prompt: str, model: str | None = None):
    return "Thanks for the gift!", None


class GenerationWidgetSyncTest(unittest.TestCase):
    def test_generated_messages_appear_in_text_areas(self) -> None:
        from streamlit.testing.v1 import AppTest

        guest_csv = (ROOT / "samples" / "guests_sample.csv").read_bytes()

        # Patch before AppTest runs app.py, so `from generation import
        # generate_message` binds the fake.
        with patch.dict(os.environ, _ENV, clear=False), patch(
            "generation.generate_message", side_effect=_fake_generate
        ):
            at = AppTest.from_file(str(ROOT / "app.py"), default_timeout=15)
            at.run()
            assert not at.exception, at.exception

            for fu in at.file_uploader:
                if fu.key == "guest_upload":
                    fu.upload("guests_sample.csv", guest_csv, "text/csv")
                    break
            at.run()
            assert not at.exception, at.exception

            guests = at.tabs[0]
            gen = next(b for b in guests.button if "Generate guest messages" in b.label)
            gen.click()
            at.run()
            assert not at.exception, at.exception

            guests = at.tabs[0]
            texts = [ta.value for ta in guests.text_area]
            self.assertTrue(texts, "no message text areas rendered")
            self.assertTrue(
                all(t and t.startswith("Thanks for the gift!") for t in texts),
                f"messages did not reach the text areas: {texts!r}",
            )


if __name__ == "__main__":
    raise SystemExit(unittest.main())
