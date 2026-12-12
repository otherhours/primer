"""Publish verified site assets from a protected Primer version tag on GitLab.com."""
import hashlib
from http.client import HTTPSConnection
from io import BytesIO
import json
import os
from pathlib import Path
import re
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED


ROOT = Path(__file__).resolve().parents[1]
API = "https://gitlab.com/api/v4"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def add_registry(archive, root, version, prefix, snapshots):
    registry = root / "site" / prefix
    manifest = json.loads((registry / "manifest.json").read_bytes())
    hashes = manifest["hashes"]
    fingerprint = digest((json.dumps(hashes, indent=2) + "\n").encode())[:16]
    revision = f"{version}-{fingerprint}"
    require(manifest["version"] == version and manifest["revision"] == revision, "Registry version or digest mismatch")
    frozen = root / "registry" / snapshots / revision
    require(frozen.is_dir(), f"Missing frozen registry {prefix}/{revision}")
    require("registry.json" in hashes and "manifest.json" not in hashes, "Invalid registry file list")
    names = {"manifest.json", *hashes}
    require({entry.name for entry in frozen.iterdir()} == names, "Frozen file list mismatch")

    for name in sorted(names):
        require(re.fullmatch(r"[a-z-]+\.json", name), "Invalid registry filename")
        data = (registry / name).read_bytes()
        require(data == (registry / revision / name).read_bytes() == (frozen / name).read_bytes(),
                f"Frozen registry differs from site: {prefix}/{name}")
        if name != "manifest.json":
            require(digest(data) == hashes[name], f"Invalid checksum: {prefix}/{name}")
        # ZipInfo uses a fixed date instead of the checkout's modification time.
        info = ZipInfo(f"{prefix}/{revision}/{name}")
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        archive.writestr(info, data, compress_type=ZIP_DEFLATED)


def registry_archive(root, version):
    output = BytesIO()
    with ZipFile(output, "w") as archive:
        add_registry(archive, root, version, "r", "releases")
        add_registry(archive, root, version, "r/web", "web-releases")
    return output.getvalue()


def assets(root, version):
    files = {name: (root / "site/design" / name).read_bytes() for name in ("primer-design.zip", "current.json")}
    current = json.loads(files["current.json"])
    with ZipFile(BytesIO(files["primer-design.zip"])) as kit:
        lock = kit.read("primer-design/primer.lock.json")
        require(digest(lock) == current["revision"], "Design kit revision mismatch")
        metadata = json.loads(lock)
        require(metadata["version"] == current["version"] == version, "Design kit version mismatch")
        require(metadata["files"] == current["files"], "Design kit manifest mismatch")
        for name, expected in current["files"].items():
            require(digest(kit.read("primer-design/" + name)) == expected, f"Invalid kit checksum: {name}")
    files["primer-registry.zip"] = registry_archive(root, version)
    files["SHA256SUMS"] = "".join(f"{digest(data)}  {name}\n" for name, data in sorted(files.items())).encode()
    return files


def publish(root, env):
    tag = env.get("CI_COMMIT_TAG", "")
    version = json.loads((root / "package.json").read_bytes())["version"]
    require(env.get("CI_PROJECT_PATH") == "otherhours/primer" and env.get("CI_API_V4_URL") == API
            and env.get("CI_PIPELINE_SOURCE") == "push" and env.get("CI_COMMIT_REF_PROTECTED") == "true",
            "Expected a protected tag push in otherhours/primer")
    require(re.fullmatch(r"v(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}", tag)
            and tag == f"v{version}", "Stable tag must match package.json")
    require(env.get("CI_JOB_TOKEN"), "Missing GitLab job token")
    require(re.fullmatch(r"[1-9][0-9]*", env.get("CI_PROJECT_ID", "")), "Missing GitLab project ID")
    files = assets(root, version)
    project = f"/api/v4/projects/{env['CI_PROJECT_ID']}"
    package = f"/packages/generic/primer/{version}"

    def request(method, path, data=None):
        # Only send the credential to GitLab. http.client never follows redirects.
        client = HTTPSConnection("gitlab.com", timeout=60)
        headers = {"JOB-TOKEN": env["CI_JOB_TOKEN"]}
        if data is not None:
            headers["Content-Type"] = "application/json" if method == "POST" else "application/octet-stream"
        try:
            client.request(method, project + path, body=data, headers=headers)
            response = client.getresponse()
            if response.status == 404 and path == f"/releases/{tag}":
                return None
            require(response.status == (200 if method == "GET" else 201),
                    f"GitLab {method} {path} failed with status {response.status}")
            require(not response.getheader("X-Next-Page"), "Unexpected pagination in release package")
            if method == "GET":
                return json.loads(response.read())
        finally:
            client.close()

    # A retry may resume a partial upload, but must never replace a file or release.
    release = request("GET", f"/releases/{tag}")
    packages = request("GET", f"/packages?package_type=generic&package_name=primer&package_version={version}&per_page=100")
    matches = [p for p in packages if p["name"] == "primer" and p["version"] == version]
    require(len(matches) <= 1, "Duplicate Primer package")
    pending = files.copy()
    if matches:
        for item in request("GET", f"/packages/{matches[0]['id']}/package_files?per_page=100"):
            name = item["file_name"]
            require(name in pending and digest(pending.pop(name)) == item["file_sha256"],
                    f"Conflicting published asset: {name}")
    links = [{"name": name, "url": f"https://gitlab.com{project}{package}/{name}",
              "direct_asset_path": "/" + name, "link_type": "package"} for name in files]
    if release is not None:
        require(not pending and release["commit"]["id"] == env["CI_COMMIT_SHA"]
                and {link["url"] for link in release["assets"]["links"]} == {link["url"] for link in links},
                "Release already exists with different contents")
        print(f"Primer {tag} already published")
        return
    for name, data in pending.items():
        request("PUT", f"{package}/{name}", data)
    payload = {"name": f"Primer {tag}", "tag_name": tag,
               "description": f"[Changelog](https://gitlab.com/otherhours/primer/-/blob/{tag}/CHANGELOG.md)",
               "assets": {"links": links}}
    request("POST", "/releases", json.dumps(payload).encode())
    print(f"Published https://gitlab.com/otherhours/primer/-/releases/{tag}")


if __name__ == "__main__":
    publish(ROOT, os.environ)
