import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]


class DesignPackTest(unittest.TestCase):
    def test_fresh_consumer(self):
        with tempfile.TemporaryDirectory() as tmp:
            consumer = Path(tmp)
            command = [sys.executable, str(ROOT / "scripts/pack-design.py"), "--output", tmp]
            archive = Path(subprocess.check_output(command, text=True).strip())
            before = archive.read_bytes()
            self.assertEqual(Path(subprocess.check_output(command, text=True).strip()).read_bytes(), before)
            with ZipFile(archive) as bundle:
                bundle.extractall(consumer)
            kit = consumer / "primer-design"
            lock = kit / "primer.lock.json"
            self.assertIn(hashlib.sha256(lock.read_bytes()).hexdigest(), archive.name)
            files = set(json.loads(lock.read_text())["files"])
            self.assertEqual(files, {str(p.relative_to(kit)) for p in kit.rglob("*") if p.is_file()} - {lock.name})
            for name in ["DESIGN.md", *sorted(files & {"workspace-recipe.md", "inbox-recipe.md", "reading-recipe.md"})]:
                for link in re.findall(r'\]\(([^)]+)\)', (kit / name).read_text()):
                    if not link.startswith("https://"):
                        self.assertTrue((kit / link).is_file(), (name, link))
            self.assertEqual(len(list((kit / "design-screens").glob("*.jpg"))), 6)
            for url in re.findall(r'url\("([^"]+)"\)', (kit / "styles/type.css").read_text()):
                self.assertTrue((kit / "styles" / url).is_file())
            source = consumer / "app.css"
            source.write_text("article { color: var(--primer-color-text-base); }")
            check = ["node", str(kit / "check.mjs"), "--verify", str(source)]
            subprocess.run(check, check=True, capture_output=True)
            source.write_text("article { color: var(--primer-made-up); }")
            self.assertNotEqual(subprocess.run(check, capture_output=True).returncode, 0)
            (kit / "DESIGN.md").write_text("tampered")
            self.assertIn("does not match", subprocess.run(check, capture_output=True, text=True).stderr)
