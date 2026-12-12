"""Archive the Vite starter without local dependencies or installed components."""
import json
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1] / "examples/react-vite"
FILES = ["components.json", "index.html", "package.json", "src/index.css", "src/main.tsx", "tsconfig.json", "vite.config.ts"]


def pack(destination, site=None):
    with ZipFile(destination, "w") as archive:
        for name in FILES:
            info = ZipInfo("react-vite/" + name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            content = (ROOT / name).read_bytes()
            if name == "components.json" and site:
                config = json.loads(content)
                config["registries"]["@primer"] = site.rstrip("/") + "/r/{name}.json"
                content = (json.dumps(config, indent=2) + "\n").encode()
            archive.writestr(info, content, compress_type=ZIP_DEFLATED)


if __name__ == "__main__":
    pack(*sys.argv[1:])
