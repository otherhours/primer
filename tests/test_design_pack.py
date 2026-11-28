import hashlib
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import threading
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
            screen = (kit / "screens" / "workspace.html").read_text()
            self.assertIn('href="../tokens.css"', screen)
            self.assertNotIn("dist/tokens.css", screen)
            self.assertIn("../styles/controls.css", screen)
            contract = json.loads((kit / "contract.json").read_text())
            sidebar = next(token for token in contract["tokens"] if token["name"] == "workspace.sidebar")
            self.assertEqual(sidebar["value"], "272px")
            padding = next(token for token in contract["tokens"] if token["name"] == "control.padding-inline")
            self.assertEqual(padding["value"], "12px")
            source = consumer / "app.css"
            source.write_text("article { color: var(--primer-color-text-base); padding: var(--primer-control-padding-inline); }")
            check = ["node", str(kit / "check.mjs"), "--verify", str(source)]
            subprocess.run(check, check=True, capture_output=True)
            for specimen in ("workspace.html", "inbox.html", "reading.html"):
                scanned = subprocess.run(
                    ["node", str(kit / "check.mjs"), "--verify", str(kit / "screens" / specimen)],
                    capture_output=True, text=True,
                )
                self.assertEqual(scanned.returncode, 0, scanned.stderr)
            source.write_text('article { color: #112233; padding: 13px; }\n<button class="primer-invented">Go</button>')
            rejected = subprocess.run(check, capture_output=True, text=True)
            self.assertNotEqual(rejected.returncode, 0)
            self.assertIn("Raw color", rejected.stderr)
            self.assertIn("Raw length", rejected.stderr)
            self.assertIn("Unknown Primer control", rejected.stderr)
            source.write_text("article { color: var(--primer-made-up); }")
            self.assertNotEqual(subprocess.run(check, capture_output=True).returncode, 0)
            (kit / "DESIGN.md").write_text("tampered")
            self.assertIn("does not match", subprocess.run(check, capture_output=True, text=True).stderr)

    def test_upstream_comparison_reports_and_keeps_the_kit(self):
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp)
            archive = Path(subprocess.check_output(
                [sys.executable, str(ROOT / "scripts/pack-design.py"), "--output", str(output)],
                text=True,
            ).strip())
            with ZipFile(archive) as bundle:
                lock_bytes = bundle.read("primer-design/primer.lock.json")
                bundle.extractall(output / "consumer")
            kit = output / "consumer" / "primer-design"
            current_path = output / "current.json"
            current = json.loads(current_path.read_text())
            self.assertEqual(current["revision"], hashlib.sha256(lock_bytes).hexdigest())
            self.assertEqual(current["archive"], "primer-design.zip")
            self.assertEqual(current["files"], json.loads(lock_bytes)["files"])
            design = (kit / "DESIGN.md").read_bytes()
            server = serve(output)
            try:
                base = f"http://127.0.0.1:{server.server_address[1]}"
                matched = subprocess.run(
                    ["node", str(kit / "check.mjs"), "--upstream", f"{base}/current.json"],
                    capture_output=True, text=True,
                )
                self.assertEqual(matched.returncode, 0, matched.stderr)
                self.assertIn(current["revision"], matched.stdout)
                waiting = json.loads(current_path.read_text())
                waiting["revision"] = "f" * 64
                waiting["version"] = "9.9.9"
                waiting["files"] = dict(waiting["files"])
                waiting["files"]["DESIGN.md"] = "0" * 64
                waiting["files"]["notes.md"] = "1" * 64
                del waiting["files"]["inbox-recipe.md"]
                current_path.write_text(json.dumps(waiting))
                differed = subprocess.run(
                    ["node", str(kit / "check.mjs"), "--upstream", f"{base}/current.json"],
                    capture_output=True, text=True,
                )
                self.assertEqual(differed.returncode, 1, differed.stdout)
                self.assertIn("9.9.9", differed.stderr)
                self.assertIn("changed DESIGN.md", differed.stderr)
                self.assertIn("added notes.md", differed.stderr)
                self.assertIn("removed inbox-recipe.md", differed.stderr)
                self.assertIn("Do not replace this kit", differed.stderr)
                self.assertEqual((kit / "DESIGN.md").read_bytes(), design)
                missing = subprocess.run(
                    ["node", str(kit / "check.mjs"), "--upstream", f"{base}/missing.json"],
                    capture_output=True, text=True,
                )
                self.assertEqual(missing.returncode, 0, missing.stderr)
                self.assertIn("was not read", missing.stderr)
            finally:
                server.shutdown()
                server.server_close()


def serve(directory):
    class Quiet(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(directory), **kwargs)

        def log_message(self, format, *args):
            return

    server = ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server
