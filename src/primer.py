"""Small stdlib adapter for Primer script messages. No output side effects."""
import json
import os
import re
import sys
from pathlib import Path

_THEMES = json.loads((Path(__file__).resolve().parent.parent / "dist/themes.json").read_text(encoding="utf-8"))
_ANSI = {"text": 37, "muted": 37, "subtle": 37, "accent": 35,
         "success": 32, "warning": 33, "error": 31, "info": 34}
_TOKEN_ROLES = {"text": "color.text.base", "muted": "color.text.subdued", "subtle": "color.text.subtle",
                "accent": "color.accent.base", "success": "color.success.base", "warning": "color.warning.base",
                "error": "color.critical.base", "info": "color.info.base"}
_SYMBOL_NAMES = {"success": "success", "warning": "warning", "error": "critical", "info": "info"}

def plain(value):
    text = re.sub(r"\x1b\][^\x07]*?(?:\x07|\x1b\\)", "", str(value))
    text = re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "", text)
    return re.sub(r"[\x00-\x1f\x7f-\x9f]", "", text)

def detect_color(env=None, is_tty=None):
    env = os.environ if env is None else env
    is_tty = sys.stdout.isatty() if is_tty is None else is_tty
    if "NO_COLOR" in env or env.get("FORCE_COLOR") == "0" or env.get("TERM") == "dumb":
        return "none"
    if "FORCE_COLOR" in env:
        return {"3": "truecolor", "2": "256"}.get(env["FORCE_COLOR"], "16")
    if not is_tty:
        return "none"
    if env.get("COLORTERM", "").lower() in ("truecolor", "24bit"):
        return "truecolor"
    return "256" if "256color" in env.get("TERM", "") else "16"

class Terminal:
    def __init__(self, theme="dark", color=None, unicode=None):
        if theme not in _THEMES:
            raise ValueError(f"Unknown theme: {theme}")
        self.tokens = _THEMES[theme]
        self.color = detect_color() if color is None else color
        if self.color not in ("none", "16", "256", "truecolor"):
            raise ValueError(f"Unknown color mode: {self.color}")
        locale = os.environ.get("LC_ALL") or os.environ.get("LC_CTYPE") or os.environ.get("LANG", "")
        self.unicode = bool(re.search(r"utf-?8", locale, re.I)) if unicode is None else unicode

    def style(self, value, role="text", bold=False):
        if role not in _ANSI:
            raise ValueError(f"Unknown role: {role}")
        text = plain(value)
        if self.color == "none":
            return text
        hex_value = self.tokens[_TOKEN_ROLES[role]].lstrip("#")
        rgb = [int(hex_value[i:i+2], 16) for i in (0, 2, 4)]
        if self.color == "truecolor":
            code = "38;2;" + ";".join(map(str, rgb))
        elif self.color == "256":
            levels = [0, 95, 135, 175, 215, 255]
            nearest = [min(range(6), key=lambda i: abs(levels[i]-v)) for v in rgb]
            index = 16 + 36*nearest[0] + 6*nearest[1] + nearest[2]
            gray = max(0, min(23, int((sum(rgb)/3-8)/10 + .5)))
            gray_dist = sum((v-(8+gray*10))**2 for v in rgb)
            cube_dist = sum((v-levels[i])**2 for v, i in zip(rgb, nearest))
            if gray_dist < cube_dist:
                index = 232 + gray
            code = f"38;5;{index}"
        else:
            code = str(_ANSI[role])
        return f"\x1b[{'1;' if bold else ''}{code}m{text}\x1b[0m"

    def status(self, message, tone="info"):
        if tone not in ("success", "warning", "error", "info"):
            raise ValueError(f"Unknown status: {tone}")
        symbol = self.tokens[f"terminal.symbols.{_SYMBOL_NAMES[tone]}"] if self.unicode else {"success": "+", "warning": "!", "error": "x", "info": "i"}[tone]
        return self.style(f"{symbol} {tone.upper()}  {plain(message)}", tone)
