#!/usr/bin/env python3
"""Import a complete reel from a streamed Drive file reference supplied on stdin."""
import argparse
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def run(command):
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode:
        # ffmpeg errors can contain the temporary authenticated source URL.
        raise RuntimeError(f"{Path(command[0]).name} failed with exit {result.returncode}")
    return result.stdout


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("id")
    args = parser.parse_args()
    url = sys.stdin.readline().strip()
    if not url.startswith("https://"):
        raise ValueError("An HTTPS file reference is required on stdin")
    spec = importlib.util.spec_from_file_location("import_media", ROOT / "scripts/import-media.py")
    importer = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(importer)
    item = next(i for i in importer.load_inventory(ROOT / "media/video-inventory.json", ROOT) if i["drive_id"] == args.id and i["group"] == "interviews")
    fingerprint = importer.fingerprint(item)
    info = json.loads(run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", url]))
    item.update(duration=float(info["format"]["duration"]), source_has_audio=any(s["codec_type"] == "audio" for s in info["streams"]))
    if not item["source_has_audio"] or item["duration"] <= 0:
        raise ValueError("The complete interview must include audio and a positive duration")
    output = ROOT / "assets/media"
    with tempfile.TemporaryDirectory(prefix=".hot-take-", dir=output) as temp:
        stage = Path(temp)
        importer.encode_full(url, item, stage)
        hashes = {role: importer.digest(stage / Path(name).name) for role, name in item["outputs"].items()}
        importer.install_outputs(stage, item, ROOT)
    catalog_path = output / "video-catalog.json"
    catalog = json.loads(catalog_path.read_text())
    catalog["sources"][args.id] = dict(source_id=args.id, group=item["group"], filename=item["filename"], outputs=item["outputs"], start=0, duration=item["duration"], source_has_audio=item["source_has_audio"], fingerprint=fingerprint, status="ready", sha256=hashes, bytes={role: (ROOT / name).stat().st_size for role, name in item["outputs"].items()})
    importer.write_report(catalog_path, catalog["sources"])
    print(f"READY {item['slug']} ({item['duration']:.2f}s)", flush=True)
    with tempfile.TemporaryDirectory(prefix="efds-transcribe-") as temp:
        audio = Path(temp) / "audio.wav"
        run(["ffmpeg", "-v", "error", "-i", str(ROOT / item["outputs"]["video"]), "-ar", "16000", "-ac", "1", str(audio)])
        transcript = ROOT / ".audit" / item["slug"]
        run(["whisper-cli", "-m", str(Path.home() / ".cache/reelscribe/models/ggml-large-v3-turbo.bin"), "-f", str(audio), "-l", "en", "-otxt", "-ovtt", "-oj", "-of", str(transcript)])
        (ROOT / item["outputs"]["video"]).with_suffix(".vtt").write_text(transcript.with_suffix(".vtt").read_text())
    print(f"TRANSCRIBED {item['slug']}", flush=True)


if __name__ == "__main__":
    main()
