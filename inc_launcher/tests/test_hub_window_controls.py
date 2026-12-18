"""INC-HUB-WINCTRL-1 Phase 1: grab discipline smoke (headless, no live tray).

  1. AgentRunModal holds a local grab while open.
  2. That grab is released on destroy, and a bare Hub holds no grab.
"""

from __future__ import annotations

from inc_launcher.agent_run_modal import AgentRunModal
from inc_launcher.config import load_config
from inc_launcher.hub_window import HubWindow


def _ask_item() -> dict:
    return {
        "label": "Ask people / owners",
        "action": "network_ask",
        "modal_bullets": ["b1", "b2"],
        "modal_title": "Ask?",
        "modal_start_label": "Start",
    }


def test_bare_hub_holds_no_grab(tk_root):
    tk_root.deiconify()
    hub = HubWindow(tk_root, load_config())
    hub.deiconify()
    hub.update_idletasks()

    assert hub.grab_current() is None

    hub.destroy()


def test_agent_run_modal_releases_grab_on_destroy(tk_root):
    tk_root.deiconify()
    hub = HubWindow(tk_root, load_config())
    hub.deiconify()
    hub.update_idletasks()

    modal = AgentRunModal(hub, _ask_item())
    modal.deiconify()
    hub.update_idletasks()

    # While open, the modal holds a local grab (the bug that blocks the Hub).
    assert hub.grab_current() is not None

    modal.destroy()
    hub.update_idletasks()

    # After destroy the grab must be gone so the Hub title bar responds again.
    assert hub.grab_current() is None

    hub.destroy()
