#!/usr/bin/env python3
"""Import complete interview clips and local transcripts from downloaded ZIPs."""
import argparse
import importlib.util
import json
from pathlib import Path
import re
import shutil
import sys
import subprocess
import tempfile
from types import SimpleNamespace
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def module(name, filename):
    spec = importlib.util.spec_from_file_location(name, ROOT / "scripts" / filename)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


def transcript_base(root, source):
    slug = re.sub(r"[^a-z0-9]+", "-", source["name"].lower()).strip("-")
    return root / "media/transcripts" / f"interviews-{slug}"


def validate_transcript(root, source, duration):
    base = transcript_base(root, source)
    result = json.loads(base.with_suffix(".json").read_text())
    if not result.get("complete") or result.get("audioFormat") != "Local original recording" or result.get("source") != source:
        raise ValueError(f"Transcript is not from the local original: {source['name']}")
    if abs(result["durationSeconds"] - duration) > 0.3 or not result.get("segments"):
        raise ValueError(f"Transcript duration or speech is missing: {source['name']}")
    for segment in result["segments"]:
        if not 0 <= segment["startMs"] < segment["endMs"] <= round(duration * 1000) or not segment["text"].strip():
            raise ValueError(f"Invalid transcript segment: {source['name']}")
    if not base.with_suffix(".txt").read_text().strip() or not base.with_suffix(".vtt").read_text().startswith("WEBVTT\n"):
        raise ValueError(f"Transcript text or captions are missing: {source['name']}")
    return result


def verified(item, record, source, root, importer):
    if not isinstance(record, dict) or record.get("status") != "ready" or record.get("fingerprint") != importer.fingerprint(item):
        return False
    try:
        complete_item = dict(item, duration=record["duration"], source_has_audio=record["source_has_audio"])
        for role in ("video", "preview"):
            target = root / item["outputs"][role]
            importer.validate_output(target, role, complete_item)
            if importer.digest(target) != record["sha256"][role]:
                return False
        validate_transcript(root, source, record["duration"])
        for field, suffix in (("captions", ".vtt"), ("transcript", ".txt")):
            target = Path(item["outputs"]["video"]).with_suffix(suffix)
            if record.get(field) != str(target) or (root / target).read_bytes() != transcript_base(root, source).with_suffix(suffix).read_bytes():
                return False
        return True
    except (OSError, ValueError, RuntimeError, KeyError, TypeError):
        return False


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--downloads", type=Path, default=Path.home() / "Downloads")
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--model", type=Path, default=Path.home() / ".cache/reelscribe/models/ggml-large-v3-turbo.bin")
    args = parser.parse_args()
    root = args.root.resolve()
    importer = module("import_media", "import-media.py")
    transcriber = module("transcribe_sources", "transcribe-spoken-sources.py")
    for binary in ("ffmpeg", "ffprobe", "whisper-cli"):
        if not shutil.which(binary):
            raise RuntimeError(f"Required executable missing: {binary}")
    if not args.model.is_file():
        raise ValueError(f"Whisper model missing: {args.model}")
    inventory = json.loads((root / "media/video-inventory.json").read_text())
    sources = {source["id"]: source for source in inventory["videos"] if source["group"] == "interviews"}
    items = sorted((item for item in importer.load_inventory(root / "media/video-inventory.json", root) if item["group"] == "interviews"), key=lambda item: item["slug"])
    archives = sorted(args.downloads.glob("Interviews-*.zip"))
    members = {}
    for archive in archives:
        with zipfile.ZipFile(archive) as zipped:
            for entry in zipped.infolist():
                name = Path(entry.filename).name.removeprefix("Copy of ")
                if entry.is_dir() or not re.fullmatch(r"Vertical reel \d+[AB]?\.mp4", name):
                    continue
                if name in members and members[name][2] != entry.file_size:
                    raise ValueError(f"Different versions of {name} in the ZIP files")
                members[name] = (archive, entry.filename, entry.file_size)
    for item in items:
        name = item["filename"].removeprefix("Copy of ")
        if name not in members or members[name][2] != item["size"]:
            raise ValueError(f"ZIP source missing or size differs from inventory: {name}")
    output = root / "assets/media"
    output.mkdir(parents=True, exist_ok=True)
    (root / "media/transcripts").mkdir(parents=True, exist_ok=True)
    catalog_path = output / "interview-catalog.json"
    records = json.loads(catalog_path.read_text())["sources"] if catalog_path.exists() else {}
    coverage = {"version": 1, "sourcesExpected": len(items), "sources": [], "complete": False}
    for item in items:
        source = sources[item["drive_id"]]
        name = item["filename"].removeprefix("Copy of ")
        archive, member, _size = members[name]
        record = records.get(source["id"])
        if verified(item, record, source, root, importer):
            print(f"SKIP {name}: complete media and local transcript verified", flush=True)
        else:
            importer.preflight(output, item["size"] + 2 * importer.LIMIT + 64 * 1024 * 1024)
            with tempfile.TemporaryDirectory(prefix=".interview-", dir=output) as directory:
                stage = Path(directory)
                original = stage / source["name"]
                print(f"EXTRACT {name}", flush=True)
                with zipfile.ZipFile(archive) as zipped, zipped.open(member) as incoming, original.open("wb") as target:
                    shutil.copyfileobj(incoming, target, 1024 * 1024)
                if original.stat().st_size != item["size"]:
                    raise ValueError(f"Extracted file size differs: {name}")
                importer.validate_source(original, item)
                streams = importer.probe(original)["streams"]
                video = next(stream for stream in streams if stream["codec_type"] == "video")
                if video["width"] >= video["height"]:
                    raise ValueError(f"Expected a portrait interview: {name}")
                original_hash = importer.digest(original)
                print(f"ENCODE {name}: {item['duration']:.2f}s", flush=True)
                importer.encode_full(original, item, stage)
                options = SimpleNamespace(source_dir=stage, ffmpeg=shutil.which("ffmpeg"), ffprobe=shutil.which("ffprobe"), whisper=shutil.which("whisper-cli"), model=str(args.model))
                transcriber.transcribe(source, root / "media/transcripts", stage, options)
                transcript = validate_transcript(root, source, item["duration"])
                importer.install_outputs(stage, item, root)
                base = Path(item["outputs"]["video"])
                captions, text = str(base.with_suffix(".vtt")), str(base.with_suffix(".txt"))
                for suffix in (".vtt", ".txt"):
                    shutil.copyfile(transcript_base(root, source).with_suffix(suffix), root / base.with_suffix(suffix))
                record = {"source_id": source["id"], "group": "interviews", "filename": source["name"], "outputs": item["outputs"], "start": 0, "duration": item["duration"], "source_has_audio": item["source_has_audio"], "fingerprint": importer.fingerprint(item), "status": "ready", "sha256": {role: importer.digest(root / path) for role, path in item["outputs"].items()}, "bytes": {role: (root / path).stat().st_size for role, path in item["outputs"].items()}, "captions": captions, "transcript": text, "originalSha256": original_hash, "localSource": {"archive": archive.name, "member": member, "bytes": item["size"]}, "transcriptEngine": transcript["engine"], "transcriptModel": transcript["model"]}
                records[source["id"]] = record
                importer.write_report(catalog_path, records)
            if not verified(item, record, source, root, importer):
                raise ValueError(f"Installed recording failed verification: {name}")
            print(f"READY {name}", flush=True)
        coverage["sources"].append({"id": source["id"], "name": name, "status": "complete", "durationSeconds": record["duration"], "localSource": record["localSource"], "originalSha256": record["originalSha256"], "transcript": str(transcript_base(root, source).with_suffix(".json").relative_to(root))})
        coverage["sourcesComplete"] = len(coverage["sources"])
        coverage["complete"] = coverage["sourcesComplete"] == len(items)
        transcriber.save(root / "media/local-interview-coverage.json", coverage)
    editorial = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", "import { INTERVIEWS } from './interviews.js'; process.stdout.write(JSON.stringify(INTERVIEWS.map(({id,start}) => ({id,start}))));"], cwd=root, text=True))
    for interview in editorial:
        record = records[interview["id"]]
        at = min(interview["start"] + 0.5, record["duration"] - 0.1)
        poster = root / record["outputs"]["poster"]
        if record.get("posterAt") != at or not poster.is_file() or importer.digest(poster) != record["sha256"]["poster"]:
            with tempfile.TemporaryDirectory(prefix=".interview-poster-", dir=output) as directory:
                staged = Path(directory) / poster.name
                importer.run(["ffmpeg", "-v", "error", "-y", "-ss", str(at), "-i", str(root / record["outputs"]["video"]), "-frames:v", "1", "-q:v", "3", str(staged)])
                importer.validate_output(staged, "poster", {"duration": record["duration"]})
                staged.replace(poster)
            record["posterAt"] = at
            record["sha256"]["poster"] = importer.digest(poster)
            record["bytes"]["poster"] = poster.stat().st_size
            importer.write_report(catalog_path, records)
    importer.write_report(catalog_path, records)
    site_catalog_path = output / "video-catalog.json"
    site_records = json.loads(site_catalog_path.read_text())["sources"] if site_catalog_path.exists() else {}
    site_records.update(records)
    importer.write_report(site_catalog_path, site_records)
    print(f"Verified and published {len(items)} complete interviews, captions, and local-source transcripts.", flush=True)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, RuntimeError, zipfile.BadZipFile) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        sys.exit(1)
