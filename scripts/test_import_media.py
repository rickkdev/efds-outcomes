"""Exercise real FFmpeg output, resume evidence, and preservation on failure."""
import contextlib
import importlib.util
import io
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("import_media", Path(__file__).with_name("import-media.py"))
media = importlib.util.module_from_spec(spec)
spec.loader.exec_module(media)


@unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"), "FFmpeg required")
class ImportTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.sources = self.root / "originals"
        self.sources.mkdir()
        self.source = self.sources / "Copy of C0001.MP4"
        self.generate(self.source, audio=True)
        self.item = dict(slug="fixture", group="presentations", drive_id="synthetic", filename="C0001.MP4", size=self.source.stat().st_size, start=0, duration=1, outputs={"video": "assets/media/presentation-fixture.mp4", "poster": "assets/media/presentation-fixture-poster.jpg", "preview": "assets/media/presentation-fixture-preview.mp4"})
        self.manifest = self.root / "manifest.json"
        self.save_manifest()
        self.args = ["--mode", "highlights", "--root", str(self.root), "--manifest", str(self.manifest), "--source-dir", str(self.sources)]

    def generate(self, target, audio):
        command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=320x180:rate=24:duration=2"]
        if audio:
            command += ["-f", "lavfi", "-i", "sine=frequency=440:duration=2"]
        command += ["-c:v", "libx264", "-threads", "2", "-pix_fmt", "yuv420p"]
        if audio:
            command += ["-c:a", "aac"]
        subprocess.run(command + [str(target)], check=True, capture_output=True)

    def save_manifest(self):
        self.manifest.write_text(json.dumps({"version": 1, "sources": [self.item]}))

    def invoke(self, *extra):
        out = io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            code = media.main(self.args + list(extra))
        return code, out.getvalue()

    def hashes(self):
        return {name: media.digest(self.root / name) for name in self.item["outputs"].values()}

    def test_real_encoding_resume_and_failed_replacements(self):
        code, output = self.invoke()
        self.assertEqual(code, 0, output)
        hashes = self.hashes()
        for role, name in self.item["outputs"].items():
            media.validate_output(self.root / name, role, self.item)
        self.assertAlmostEqual(float(media.probe(self.root / self.item["outputs"]["video"])["format"]["duration"]), 1, delta=0.1)
        code, output = self.invoke()
        self.assertEqual(code, 0, output)
        self.assertIn("SKIP fixture", output)
        self.assertEqual(hashes, self.hashes())
        poster = self.root / self.item["outputs"]["poster"]
        poster.write_bytes(poster.read_bytes() + b"changed")
        code, output = self.invoke()
        self.assertEqual(code, 0, output)
        self.assertIn("READY fixture", output)
        self.assertEqual(hashes, self.hashes())
        self.source.write_text("<!DOCTYPE html><html>quota exceeded</html>")
        code, output = self.invoke("--force")
        self.assertEqual(code, 1, output)
        self.assertIn("HTML", output)
        self.assertEqual(hashes, self.hashes())
        self.source.write_bytes(b"not a movie")
        code, output = self.invoke("--force")
        self.assertEqual(code, 1, output)
        self.assertIn("ffprobe failed", output)
        self.assertEqual(hashes, self.hashes())
        # A valid video without audio reaches FFmpeg, whose required audio mapping fails.
        self.generate(self.source, audio=False)
        code, output = self.invoke("--force")
        self.assertEqual(code, 1, output)
        self.assertIn("ffmpeg failed", output)
        self.assertEqual(hashes, self.hashes())
        report = json.loads((self.root / "assets/media/import-report.json").read_text())
        self.assertEqual(report["sources"]["fixture"]["status"], "failed")
        self.assertFalse(list((self.root / "assets/media").glob(".import-*")))

    def test_broll_is_muted_and_complete(self):
        self.item.update(group="broll", outputs={"video": "assets/media/broll-C0001.mp4"})
        self.save_manifest()
        code, output = self.invoke()
        self.assertEqual(code, 0, output)
        info = media.probe(self.root / self.item["outputs"]["video"])
        self.assertFalse(any(stream["codec_type"] == "audio" for stream in info["streams"]))
        self.assertAlmostEqual(float(info["format"]["duration"]), 1, delta=0.1)

    def test_dry_run_never_downloads_or_reads_credentials(self):
        with patch.object(media, "download", side_effect=AssertionError("network")), patch.dict(media.os.environ, {"GOOGLE_DRIVE_CREDENTIALS_JSON": "invalid"}):
            code, output = self.invoke("--dry-run")
        self.assertEqual(code, 0, output)
        self.assertIn("fixture", output)
        self.assertFalse((self.root / "assets").exists())

    def test_preflight_fails_before_download(self):
        self.args = self.args[:-2]
        with patch.object(media.shutil, "disk_usage", return_value=shutil._ntuple_diskusage(100, 100, 0)), patch.object(media, "download", side_effect=AssertionError("network")):
            code, output = self.invoke()
        self.assertEqual(code, 1, output)
        self.assertIn("Insufficient temporary disk space", output)

    def test_manifest_rejects_escape_duplicate_and_invalid_range(self):
        self.item["outputs"]["video"] = "assets/media/../../escape.mp4"
        self.save_manifest()
        self.assertEqual(self.invoke("--dry-run")[0], 1)
        self.item["outputs"]["video"] = "assets/media/ok.mp4"
        self.item["duration"] = -1
        self.save_manifest()
        self.assertEqual(self.invoke("--dry-run")[0], 1)
        self.item["duration"] = 1
        self.manifest.write_text(json.dumps({"version": 1, "sources": [self.item, self.item]}))
        self.assertEqual(self.invoke("--dry-run")[0], 1)


@unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"), "FFmpeg required")
class FullImportTest(unittest.TestCase):
    generate = ImportTest.generate
    save_manifest = ImportTest.save_manifest
    invoke = ImportTest.invoke
    def setUp(self):
        ImportTest.setUp(self)
        self.inventory = self.root / "inventory.json"
        self.entry = dict(group="presentations", id="full-fixture", name="Copy of C0001.MP4", bytes=self.source.stat().st_size)
        self.save_inventory()
        self.args = ["--root", str(self.root), "--inventory", str(self.inventory), "--source-dir", str(self.sources)]

    def save_inventory(self, entries=None):
        self.inventory.write_text(json.dumps({"version": 1, "videos": entries or [self.entry]}))

    def test_complete_recording_resume_corruption_and_preservation(self):
        code, output = self.invoke()
        self.assertEqual(code, 0, output)
        path = self.root / "assets/media/full/presentations/C0001.mp4"
        info = media.probe(path)
        self.assertAlmostEqual(float(info["format"]["duration"]), 2, delta=0.1)
        self.assertTrue(any(s["codec_name"] == "aac" for s in info["streams"]))
        catalog = self.root / "assets/media/video-catalog.json"
        records = json.loads(catalog.read_text())["sources"]
        record = records["full-fixture"]
        self.assertEqual(record["status"], "ready")
        self.assertEqual(set(record["outputs"]), {"video", "poster", "preview"})
        hashes = {role: media.digest(self.root / name) for role, name in record["outputs"].items()}
        records["unselected-source"] = {"status": "failed", "error": "prior attempt"}
        media.write_report(catalog, records)
        code, output = self.invoke("--only", "full-fixture")
        self.assertEqual(code, 0, output)
        self.assertIn("SKIP C0001", output)
        path.write_bytes(b"corrupt")
        code, output = self.invoke()
        self.assertEqual(code, 0, output)
        self.assertIn("READY C0001", output)
        self.assertEqual(hashes["video"], media.digest(path))
        self.source.write_bytes(b"invalid movie")
        code, output = self.invoke("--force")
        self.assertEqual(code, 1, output)
        self.assertEqual(hashes["video"], media.digest(path))
        records = json.loads(catalog.read_text())["sources"]
        self.assertEqual(records["full-fixture"]["status"], "failed")
        self.assertIn("unselected-source", records)
        self.generate(self.source, audio=False)
        self.entry["bytes"] = self.source.stat().st_size
        self.save_inventory()
        code, output = self.invoke("--force")
        self.assertEqual(code, 1, output)
        self.assertIn("requires an audio stream", output)
        self.assertEqual(hashes["video"], media.digest(path))

    def test_broll_retains_optional_audio(self):
        self.entry["group"] = "broll"
        self.save_inventory()
        code, output = self.invoke()
        self.assertEqual(code, 0, output)
        path = self.root / "assets/media/full/broll/C0001.mp4"
        self.assertTrue(any(s["codec_name"] == "aac" for s in media.probe(path)["streams"]))
        self.generate(self.source, audio=False)
        self.entry["bytes"] = self.source.stat().st_size
        self.save_inventory()
        code, output = self.invoke("--force")
        self.assertEqual(code, 0, output)
        self.assertFalse(any(s["codec_type"] == "audio" for s in media.probe(path)["streams"]))

    def test_size_fallback_keeps_complete_duration(self):
        original_run = media.run
        padded = False
        def run_with_oversize_first_encode(command):
            nonlocal padded
            result = original_run(command)
            if command[0] == "ffmpeg" and "-crf" in command and not padded:
                target = Path(command[-1])
                with target.open("ab") as stream:
                    stream.write(b"x" * (media.LIMIT - target.stat().st_size))
                padded = True
            return result
        with patch.object(media, "LIMIT", 350000), patch.object(media, "run", side_effect=run_with_oversize_first_encode):
            code, output = self.invoke()
        self.assertEqual(code, 0, output)
        self.assertTrue(padded)
        path = self.root / "assets/media/full/presentations/C0001.mp4"
        self.assertLess(path.stat().st_size, 350000)
        self.assertAlmostEqual(float(media.probe(path)["format"]["duration"]), 2, delta=0.1)

    def test_inventory_path_collisions_and_offline_plan(self):
        with patch.object(media, "download", side_effect=AssertionError("network")), patch.dict(media.os.environ, {"GOOGLE_DRIVE_CREDENTIALS_JSON": "invalid"}):
            code, output = self.invoke("--dry-run")
        self.assertEqual(code, 0, output)
        self.assertIn("complete recording", output)
        self.assertFalse((self.root / "assets").exists())
        self.save_inventory([self.entry, dict(self.entry, id="other-id", name="c0001.mp4")])
        self.assertEqual(self.invoke("--dry-run")[0], 1)
        self.save_inventory([dict(self.entry, name="../escape.mp4")])
        self.assertEqual(self.invoke("--dry-run")[0], 1)
        self.save_inventory()
        self.args = self.args[:-2]
        with patch.object(media.shutil, "disk_usage", return_value=shutil._ntuple_diskusage(100, 100, 0)), patch.object(media, "download", side_effect=AssertionError("network")):
            code, output = self.invoke()
        self.assertEqual(code, 1, output)
        self.assertIn("Insufficient temporary disk space", output)


if __name__ == "__main__":
    unittest.main()
