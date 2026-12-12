from io import BytesIO
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import Mock, patch
from zipfile import ZipFile

from scripts import publish_release as release


def encoded(value):
    return (json.dumps(value, indent=2) + "\n").encode()


def response(status, payload=None):
    reply = Mock(status=status)
    reply.getheader.return_value = None
    reply.read.return_value = encoded(payload)
    return reply


class ReleaseTest(unittest.TestCase):
    def setUp(self):
        output = patch.object(release, "print", create=True)
        output.start()
        self.addCleanup(output.stop)
        mock = patch.object(release, "HTTPSConnection")
        self.client = mock.start().return_value
        self.addCleanup(mock.stop)
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.env = dict(CI_PROJECT_PATH="otherhours/primer", CI_PROJECT_ID="123", CI_API_V4_URL="https://gitlab.com/api/v4",
                        CI_COMMIT_REF_PROTECTED="true", CI_PIPELINE_SOURCE="push",
                        CI_COMMIT_TAG="v1.2.3", CI_JOB_TOKEN="test-token", CI_COMMIT_SHA="a" * 40)
        version = "1.2.3"
        (self.root / "package.json").write_bytes(encoded({"version": version}))
        design = self.root / "site/design"
        design.mkdir(parents=True)
        files = {"tokens.css": release.digest(b"example")}
        lock = encoded({"version": version, "files": files})
        with ZipFile(design / "primer-design.zip", "w") as kit:
            kit.writestr("primer-design/primer.lock.json", lock)
            kit.writestr("primer-design/tokens.css", b"example")
        (design / "current.json").write_bytes(encoded({"version": version, "revision": release.digest(lock), "files": files}))
        self.frozen = self.snapshot(version, "r", "releases", {"registry.json": b"{}"})
        self.web = self.snapshot(version, "r/web", "web-releases",
                                 {"registry.json": b'{"name":"primer-web"}', "dialog.json": b'{"name":"dialog"}'})

    def snapshot(self, version, prefix, snapshots, items):
        hashes = {name: release.digest(data) for name, data in items.items()}
        revision = version + "-" + release.digest(encoded(hashes))[:16]
        frozen = self.root / "registry" / snapshots / revision
        registry = self.root / "site" / prefix
        for folder in [frozen, registry, registry / revision]:
            folder.mkdir(parents=True)
            for name, data in items.items():
                (folder / name).write_bytes(data)
            (folder / "manifest.json").write_bytes(encoded({"version": version, "revision": revision, "hashes": hashes}))
        return frozen

    def test_release_and_retry(self):
        self.client.getresponse.side_effect = [response(404), response(200, [])] + [response(201)] * 5
        release.publish(self.root, self.env)
        calls = self.client.request.call_args_list
        self.assertEqual([c.args[0] for c in calls], ["GET", "GET", "PUT", "PUT", "PUT", "PUT", "POST"])
        self.assertTrue(all(c.kwargs["headers"]["JOB-TOKEN"] == "test-token" for c in calls))
        files = {c.args[1].split("/")[-1]: c.kwargs["body"] for c in calls if c.args[0] == "PUT"}
        self.assertEqual(files, release.assets(self.root, "1.2.3"))
        with ZipFile(BytesIO(files["primer-registry.zip"])) as archive:
            expected = {f"{prefix}/{frozen.name}/{item.name}": item.read_bytes()
                        for prefix, frozen in (("r", self.frozen), ("r/web", self.web)) for item in frozen.iterdir()}
            self.assertCountEqual(archive.namelist(), expected.keys())
            for name, content in expected.items():
                self.assertEqual(archive.read(name), content)
        payload = json.loads(calls[-1].kwargs["body"])
        self.assertNotIn("test-token", str(payload))
        self.assertEqual(payload["tag_name"], "v1.2.3")
        self.assertNotIn("ref", payload)
        self.assertEqual({link["direct_asset_path"] for link in payload["assets"]["links"]},
                         {"/primer-design.zip", "/current.json", "/primer-registry.zip", "/SHA256SUMS"})

        self.client.reset_mock()
        payload["commit"] = {"id": self.env["CI_COMMIT_SHA"]}
        existing = [{"file_name": name, "file_sha256": release.digest(data)} for name, data in files.items()]
        self.client.getresponse.side_effect = [response(200, payload), self.package(), response(200, existing)]
        release.publish(self.root, self.env)
        self.assertEqual([c.args[0] for c in self.client.request.call_args_list], ["GET"] * 3)

    def package(self):
        return response(200, [{"name": "primer", "version": "1.2.3", "id": 42}])

    def test_resumes_a_partial_upload(self):
        existing = [{"file_name": "primer-design.zip",
                     "file_sha256": release.digest((self.root / "site/design/primer-design.zip").read_bytes())}]
        self.client.getresponse.side_effect = [response(404), self.package(), response(200, existing)] + [response(201)] * 4
        release.publish(self.root, self.env)
        uploads = [c.args[1] for c in self.client.request.call_args_list if c.args[0] == "PUT"]
        self.assertEqual(set(uploads), {f"/api/v4/projects/123/packages/generic/primer/1.2.3/{name}"
                                        for name in ["current.json", "primer-registry.zip", "SHA256SUMS"]})

    def test_refuses_conflicting_upload_and_redirect(self):
        conflict = [{"file_name": "primer-design.zip", "file_sha256": "wrong"}]
        self.client.getresponse.side_effect = [response(404), self.package(), response(200, conflict), response(302)]
        with self.assertRaisesRegex(ValueError, "Conflicting"):
            release.publish(self.root, self.env)
        with self.assertRaisesRegex(ValueError, "302"):
            release.publish(self.root, self.env)
        self.assertEqual([c.args[0] for c in self.client.request.call_args_list], ["GET"] * 4)

    def test_wrong_context_or_damaged_artifacts_fail_before_network(self):
        for overrides in [dict(CI_PROJECT_PATH="fork/primer"), dict(CI_COMMIT_REF_PROTECTED="false"),
                          dict(CI_PIPELINE_SOURCE="web"), dict(CI_API_V4_URL="https://other.invalid"),
                          dict(CI_COMMIT_TAG="v1.2.4"), dict(CI_COMMIT_TAG="v1.2.3-beta.1")]:
            with self.subTest(overrides=overrides), self.assertRaises(ValueError):
                release.publish(self.root, {**self.env, **overrides})
        (self.frozen / "registry.json").write_bytes(b"changed")
        with self.assertRaisesRegex(ValueError, "differs"):
            release.publish(self.root, self.env)
        self.frozen.rename(self.root / "unfrozen")
        with self.assertRaisesRegex(ValueError, "Missing frozen"):
            release.publish(self.root, self.env)
        (self.root / "site/design/current.json").write_bytes(encoded({"revision": "wrong"}))
        with self.assertRaisesRegex(ValueError, "kit revision"):
            release.publish(self.root, self.env)
        self.client.request.assert_not_called()

    def test_web_registry_is_required_and_verified_before_network(self):
        site = self.root / "site/r/web"
        (site / self.web.name / "dialog.json").write_bytes(b"changed")
        with self.assertRaisesRegex(ValueError, "differs from site: r/web/dialog.json"):
            release.publish(self.root, self.env)
        for folder in (site, self.web):
            (folder / "dialog.json").write_bytes(b"changed")
        with self.assertRaisesRegex(ValueError, "Invalid checksum: r/web/dialog.json"):
            release.publish(self.root, self.env)
        self.web.rename(self.root / "unfrozen-web")
        with self.assertRaisesRegex(ValueError, "Missing frozen registry r/web"):
            release.publish(self.root, self.env)
        self.client.request.assert_not_called()
