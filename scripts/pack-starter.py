"""Build deterministic archives of the examples offered in the catalog."""
import json
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1] / "examples/react-vite"
FILES = ["components.json", "index.html", "package.json", "src/index.css", "src/main.tsx", "tsconfig.json", "vite.config.ts"]
WEB_FILES = ["web-preview/index.html", "web-preview/save-view.html",
             "web-preview/focus.html", "web-preview/scope.html", "web-preview/guide.css",
             "web/dialog.js", "web/popover.js", "web/dropdown-menu.js",
             "web/floating.js", "web/elements.css", "web/foundation.css", "web/LICENSE.txt", "web/GEIST-LICENSE.txt"]


def pack(destination, site=None, web_root=None, *, registry=False, dialog=False):
    prefix, root, files = ("primer-web", Path(web_root), WEB_FILES) if web_root else ("react-vite", ROOT, FILES)
    if dialog:
        prefix = "primer-dialog-vite"
    if registry:
        prefix, root = "registry", ROOT.parent / "registry"
        files = ["registry.json", "expense-labels.js", "expense-status.js", "LICENSE"]
    with ZipFile(destination, "w") as archive:
        for name in files:
            info = ZipInfo(f"{prefix}/{name}")
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            content = (root / name).read_bytes()
            if dialog and name == "index.html":
                content = content.replace(b"Primer records workspace", b"Rename a view with Primer")
            if dialog and name == "src/main.tsx":
                # Keep the starter identical to the example rendered in the catalog.
                source = (ROOT.parents[1] / "catalog/preview/examples/dialog.tsx").read_text()
                content = ("import { createRoot } from 'react-dom/client';\nimport './index.css';\n"
                           + source.replace("../../../registry/ui/", "@/components/ui/primer/")
                           + "\ncreateRoot(document.getElementById('root')!).render(<Example />);\n").encode()
            if name == "components.json" and site:
                config = json.loads(content)
                config["registries"]["@primer"] = site.rstrip("/") + "/r/{name}.json"
                content = (json.dumps(config, indent=2) + "\n").encode()
            archive.writestr(info, content, compress_type=ZIP_DEFLATED)


if __name__ == "__main__":
    if sys.argv[1] == "--registry":
        pack(sys.argv[2], registry=True)
    elif sys.argv[1] == "--dialog":
        pack(*sys.argv[2:], dialog=True)
    else:
        pack(*sys.argv[1:])
