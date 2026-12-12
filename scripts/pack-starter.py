"""Archive the Vite starter without local dependencies or installed components."""
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1] / "examples/react-vite"
FILES = ["components.json", "index.html", "package.json", "src/index.css", "src/main.tsx", "tsconfig.json", "vite.config.ts"]


def pack(destination):
    with ZipFile(destination, "w") as archive:
        for name in FILES:
            info = ZipInfo("react-vite/" + name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, (ROOT / name).read_bytes(), compress_type=ZIP_DEFLATED)


if __name__ == "__main__":
    pack(sys.argv[1])
