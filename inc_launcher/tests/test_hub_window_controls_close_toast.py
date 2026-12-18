"""INC-HUB-WINCTRL-1 Phase 3: close path never creates a second Tk root.

Stays uncommitted with the hub_window.py close-toast change it depends on.
"""

from __future__ import annotations

import sys
from pathlib import Path

from inc_launcher.config import load_config
from inc_launcher.hub_window import HubWindow


def test_close_toast_passes_explicit_parent(tk_root, monkeypatch):
    pr = Path(r"C:\dev\project_reminder")
    if pr.is_dir() and str(pr) not in sys.path:
        sys.path.insert(0, str(pr))
    import tray_close_banner

    captured: dict = {}

    def fake_banner(app_name: str, **kwargs) -> bool:
        captured["app_name"] = app_name
        captured["parent_tk"] = kwargs.get("parent_tk")
        return True

    monkeypatch.setattr(
        tray_close_banner, "show_minimize_to_tray_banner", fake_banner
    )

    tk_root.deiconify()
    hub = HubWindow(tk_root, load_config())
    hub.deiconify()
    hub.update_idletasks()

    # No on_close callback, so _handle_close withdraws and shows the toast.
    hub._handle_close()

    assert captured.get("app_name") == "Inc Launcher"
    assert captured["parent_tk"] is hub
    assert hub.state() == "withdrawn"

    hub.destroy()
