"""Build a portable, content-addressed Primer design skill using the Python standard library."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
FILES = {
    "LICENSE.txt": "LICENSE",
    "SKILL.md": "skills/primer-design/SKILL.md",
    "DESIGN.md": "docs/design-standard.md",
    "workspace-recipe.md": "docs/workspace-recipe.md",
    "inbox-recipe.md": "docs/inbox-recipe.md",
    "reading-recipe.md": "docs/reading-recipe.md",
    "contract.json": "dist/contract.json",
    "tokens.css": "dist/tokens.css",
    "styles/type.css": "styles/type.css",
    "styles/controls.css": "styles/controls.css",
    "styles/controls.js": "styles/controls.js",
    "screens/workspace.html": "examples/screens/workspace.html",
    "screens/inbox.html": "examples/screens/inbox.html",
    "screens/reading.html": "examples/screens/reading.html",
    "assets/fonts/Geist-Variable.woff2": "assets/fonts/Geist-Variable.woff2",
    "assets/fonts/GEIST-LICENSE.txt": "assets/fonts/GEIST-LICENSE.txt",
    "check.mjs": "scripts/tokens/check.mjs",
}
for recipe in ("board", "inbox", "page"):
    for width in ("desktop", "phone"):
        filename = f"design-screens/{recipe}-{width}.jpg"
        FILES[filename] = f"docs/{filename}"


def load(name, source):
    data = (ROOT / source).read_bytes()
    if name.startswith("screens/") and name.endswith(".html"):
        text = data.decode("utf-8")
        text = text.replace('href="../../dist/tokens.css"', 'href="../tokens.css"')
        text = text.replace("../../styles/", "../styles/")
        data = text.encode("utf-8")
    return data


def pack(destination):
    contents = {name: load(name, source) for name, source in FILES.items()}
    checksums = {name: hashlib.sha256(data).hexdigest() for name, data in sorted(contents.items())}
    lock = {
        "name": "primer-design",
        "version": json.loads((ROOT / "package.json").read_text())["version"],
        "adapter": "tokens.css",
        "files": checksums,
    }
    manifest = (json.dumps(lock, indent=2) + "\n").encode()
    contents["primer.lock.json"] = manifest
    revision = hashlib.sha256(manifest).hexdigest()
    destination.mkdir(parents=True, exist_ok=True)
    archive = destination / f"primer-design-{revision}.zip"
    with tempfile.NamedTemporaryFile(dir=destination, delete=False) as staged:
        temp_path = Path(staged.name)
    try:
        with ZipFile(temp_path, "w") as bundle:
            for name, data in sorted(contents.items()):
                entry = ZipInfo(f"primer-design/{name}", date_time=(1980, 1, 1, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                bundle.writestr(entry, data, compress_type=ZIP_DEFLATED)
        temp_path.chmod(0o644)
        os.replace(temp_path, archive)
    finally:
        temp_path.unlink(missing_ok=True)
    current = {
        "name": lock["name"],
        "version": lock["version"],
        "revision": revision,
        "archive": "primer-design.zip",
        "files": lock["files"],
    }
    (destination / "current.json").write_text(json.dumps(current, indent=2) + "\n", encoding="utf-8")
    return archive


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "work/design-packs")
    print(pack(parser.parse_args().output))
