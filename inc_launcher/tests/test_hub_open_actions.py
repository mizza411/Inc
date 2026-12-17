"""INC-HUB-OPEN-ACTIONS-1 — show_hub also opens configured file + url.

Additive: config drives the list, run_hub_open_actions dispatches through the
shared run_action helper. No live os.startfile / webbrowser here (mocked).
"""

from unittest.mock import patch

from inc_launcher.config import load_config
from inc_launcher.hub_window import run_hub_open_actions


def _actions(config=None):
    cfg = config or load_config()
    return cfg.get("hub_open_actions") or []


def test_config_declares_file_and_url_actions():
    actions = _actions()
    assert len(actions) == 2
    by_action = {a.get("action") for a in actions}
    assert by_action == {"file", "url"}
    file_item = next(a for a in actions if a["action"] == "file")
    url_item = next(a for a in actions if a["action"] == "url")
    assert "MARKETING_CHANNELS.docx" in file_item["path"]
    assert "streamlit.app" in url_item["url"]


def test_config_paths_resolve_on_disk():
    from inc_launcher.config import resolve_path

    file_item = next(a for a in _actions() if a["action"] == "file")
    assert resolve_path(file_item["path"]).is_file()


def test_run_hub_open_actions_dispatches_each():
    cfg = load_config()
    actions = _actions(cfg)
    calls = []
    with patch(
        "inc_launcher.hub_window.run_action",
        side_effect=lambda item, root: calls.append(item),
    ):
        run_hub_open_actions(cfg)
    assert [c["action"] for c in calls] == [a["action"] for a in actions]


def test_run_hub_open_actions_missing_key_is_safe():
    with patch("inc_launcher.hub_window.run_action") as ra:
        run_hub_open_actions({})
        run_hub_open_actions({"settings": {}})
        run_hub_open_actions({"hub_open_actions": None})
    assert ra.call_count == 0


def test_run_hub_open_actions_swallows_failure():
    cfg = load_config()
    with patch(
        "inc_launcher.hub_window.run_action",
        side_effect=RuntimeError("boom"),
    ):
        # Must not raise, so the Hub still opens even if an open fails.
        run_hub_open_actions(cfg)
