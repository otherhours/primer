"""Run from any working directory: python3 /path/to/inkline/examples/script.py."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'src'))
from inkline import Terminal
ui = Terminal(unicode=True)
print(ui.status('Tokens generated.', 'success'))
print(ui.status('Supernova is not connected yet.', 'warning'), file=sys.stderr)
