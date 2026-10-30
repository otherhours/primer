import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'src'))
from primer import Terminal, detect_color, plain

class ScriptAdapterTests(unittest.TestCase):
    def test_color_capabilities(self):
        self.assertEqual(detect_color({'NO_COLOR': '', 'FORCE_COLOR': '3'}, True), 'none')
        self.assertEqual(detect_color({'FORCE_COLOR': '2'}, False), '256')
        self.assertEqual(detect_color({}, False), 'none')
        self.assertEqual(detect_color({'COLORTERM': 'truecolor'}, True), 'truecolor')

    def test_plain_status_and_control_stripping(self):
        ui = Terminal(color='none', unicode=False)
        self.assertEqual(ui.status('Done\x1b[2J', 'success'), '+ SUCCESS  Done')
        self.assertEqual(plain('\x1b]8;;url\x1b\\link\x1b]8;;\x1b\\'), 'link')

    def test_shared_theme_and_modes(self):
        for theme in ['dark', 'light']:
            for color in ['truecolor', '256', '16']:
                ui = Terminal(theme=theme, color=color, unicode=True)
                result = ui.status('Done', 'success')
                self.assertIn('✓ SUCCESS', result)
                self.assertTrue(result.endswith('\x1b[0m'))
                self.assertTrue(ui.tokens['color.accent.base'].startswith('#'))

    def test_invalid_options(self):
        with self.assertRaises(ValueError): Terminal(theme='bad')
        with self.assertRaises(ValueError): Terminal(color='bad')
        with self.assertRaises(ValueError): Terminal().status('x', 'bad')
        with self.assertRaises(ValueError): Terminal().style('x', 'bad')

if __name__ == '__main__': unittest.main()
