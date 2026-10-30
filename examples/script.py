"""Run from any working directory: python3 /path/to/primer/examples/script.py."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'src'))
from primer import Terminal
ui = Terminal(unicode=True)
print(ui.status('Tokens generated.', 'success'))
print(ui.status('Deprecated names are still in use.', 'warning'), file=sys.stderr)
