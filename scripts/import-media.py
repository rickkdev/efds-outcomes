#!/usr/bin/env python3
"""Import complete web recordings or highlights without storing camera originals in Git."""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import signal
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
LIMIT = 95 * 1024 * 1024
ENCODING = {"video": "libx264", "height": 720, "crf": 24, "preset": "fast", "audio": "aac", "audio_bitrate": "96k", "maxrate": "4M", "bufsize": "8M", "version": 1}


def load_manifest(path, root):
    data = json.loads(path.read_text())
    if not isinstance(data, dict) or data.get("version") != 1 or not isinstance(data.get("sources"), list) or not data["sources"]:
        raise ValueError("Manifest requires version 1 and a nonempty sources list")
    ids, slugs, targets = set(), set(), set()
    for item in data["sources"]:
        if not isinstance(item, dict):
            raise ValueError("Every manifest source must be an object")
        for field in ("slug", "group", "drive_id", "filename", "size", "start", "duration", "outputs"):
            if field not in item:
                raise ValueError(f"Manifest source missing {field}")
        if not isinstance(item["slug"], str) or not re.fullmatch(r"[a-zA-Z0-9_-]+", item["slug"]) or item["slug"] in slugs:
            raise ValueError("Source slugs must be unique safe names")
        if not isinstance(item["drive_id"], str) or not re.fullmatch(r"[a-zA-Z0-9_-]+", item["drive_id"]) or item["drive_id"] in ids:
            raise ValueError("Drive IDs must be unique safe IDs")
        if item["group"] not in ("presentations", "broll"):
            raise ValueError("Unknown source group")
        if not isinstance(item["filename"], str) or not re.fullmatch(r"C\d{4}\.MP4", item["filename"]):
            raise ValueError("Source filename must be CXXXX.MP4")
        if type(item["size"]) is not int or item["size"] <= 0:
            raise ValueError("Source size must be a positive integer")
        for key in ("start", "duration"):
            if type(item[key]) not in (int, float) or not math.isfinite(item[key]) or item[key] < 0 or (key == "duration" and item[key] == 0):
                raise ValueError("Excerpt range must be finite and positive (start may be zero)")
        expected = {"video", "poster", "preview"} if item["group"] == "presentations" else {"video"}
        if not isinstance(item["outputs"], dict) or set(item["outputs"]) != expected:
            raise ValueError("Unexpected output roles")
        for role, name in item["outputs"].items():
            if not isinstance(name, str):
                raise ValueError("Output targets must be strings")
            p = PurePosixPath(name)
            suffix = ".jpg" if role == "poster" else ".mp4"
            if p.is_absolute() or len(p.parts) != 3 or p.parts[:2] != ("assets", "media") or not re.fullmatch(r"[A-Za-z0-9_-]+" + re.escape(suffix), p.name):
                raise ValueError("Outputs must be safe filenames directly within assets/media")
            if name in targets or not (root / name).resolve().is_relative_to(root.resolve()):
                raise ValueError("Duplicate or escaping output target")
            targets.add(name)
        ids.add(item["drive_id"])
        slugs.add(item["slug"])
    return data["sources"]


def load_inventory(path, root):
    data = json.loads(path.read_text())
    if not isinstance(data, dict) or data.get("version") != 1 or not isinstance(data.get("videos"), list) or not data["videos"]:
        raise ValueError("Inventory requires version 1 and a nonempty videos list")
    items, ids, targets = [], set(), set()
    for entry in data["videos"]:
        if not isinstance(entry, dict):
            raise ValueError("Inventory entries must be objects")
        source_id, name, size, group = (entry.get(k) for k in ("id", "name", "bytes", "group"))
        if not isinstance(source_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]+", source_id) or source_id in ids:
            raise ValueError("Drive IDs must be unique safe IDs")
        if group not in ("presentations", "interviews", "broll", "keynotes"):
            raise ValueError("Unknown inventory group")
        if not isinstance(name, str) or not name or Path(name).name != name or "\\" in name or name in (".", ".."):
            raise ValueError("Unsafe original filename")
        if type(size) is not int or size <= 0:
            raise ValueError("Source size must be a positive integer")
        original = name.removeprefix("Copy of ")
        stem = re.sub(r"[^A-Za-z0-9_-]+", "-", Path(original).stem).strip("-")
        if not stem:
            raise ValueError("Original filename has no usable stem")
        base = f"assets/media/full/{group}/{stem}"
        outputs = {"video": base + ".mp4", "poster": base + "-poster.jpg", "preview": base + "-preview.mp4"}
        for target in outputs.values():
            if target.casefold() in targets or not (root / target).resolve().is_relative_to(root.resolve()):
                raise ValueError("Duplicate or escaping output target")
            targets.add(target.casefold())
        ids.add(source_id)
        items.append(dict(mode="full", slug=stem, group=group, drive_id=source_id, filename=name, size=size, start=0, outputs=outputs))
    return items


def fingerprint(item):
    source = {k: v for k, v in item.items() if not (item.get("mode") == "full" and k in ("duration", "source_has_audio"))}
    settings = dict(ENCODING, full_encoding_version=1) if item.get("mode") == "full" else ENCODING
    return hashlib.sha256(json.dumps({"source": source, "encoding": settings}, sort_keys=True).encode()).hexdigest()


def run(command):
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode:
        raise RuntimeError(f"{Path(command[0]).name} failed: {result.stderr[-1800:]}")
    return result.stdout


def probe(path):
    return json.loads(run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)]))


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def validate_output(path, role, item):
    if not path.is_file() or not 0 < path.stat().st_size < LIMIT:
        raise ValueError(f"Output missing, empty, or at least 95 MiB: {path.name}")
    info = probe(path)
    videos = [s for s in info["streams"] if s["codec_type"] == "video"]
    if not videos:
        raise ValueError(f"Output has no video/image stream: {path.name}")
    if role == "poster":
        if videos[0]["codec_name"] != "mjpeg":
            raise ValueError("Poster is not a JPEG")
        return
    expected = min(5, item["duration"]) if role == "preview" else item["duration"]
    actual = float(info["format"]["duration"])
    if abs(actual - expected) > 0.3 or videos[0]["codec_name"] != "h264" or videos[0]["height"] != 720:
        raise ValueError(f"Output encoding or duration mismatch: {path.name}")
    if item.get("mode") == "full" and abs(float(videos[0].get("duration", actual)) - expected) > 0.3:
        raise ValueError("Video stream does not cover the complete recording")
    audios = [s for s in info["streams"] if s["codec_type"] == "audio"]
    muted = role == "preview" or (item["group"] == "broll" and (item.get("mode") != "full" or not item.get("source_has_audio")))
    if muted:
        if audios:
            raise ValueError("Muted output contains audio")
    elif not audios or audios[0]["codec_name"] != "aac":
        raise ValueError("Recording requires an AAC audio stream")
    elif item.get("mode") == "full" and abs(float(audios[0].get("duration", actual)) - expected) > 0.5:
        raise ValueError("Audio stream does not cover the complete recording")


def complete(item, record, root):
    if not isinstance(record, dict) or record.get("status") != "ready" or record.get("fingerprint") != fingerprint(item):
        return False
    if item.get("mode") == "full":
        duration = record.get("duration")
        if type(duration) not in (int, float) or not math.isfinite(duration) or duration <= 0 or type(record.get("source_has_audio")) is not bool:
            return False
        item = dict(item, duration=duration, source_has_audio=record["source_has_audio"])
    hashes = record.get("sha256")
    if not isinstance(hashes, dict):
        return False
    try:
        for role, name in item["outputs"].items():
            validate_output(root / name, role, item)
            if digest(root / name) != hashes.get(role):
                return False
        return True
    except (ValueError, RuntimeError, OSError, KeyError):
        return False


def preflight(directory, required):
    free = shutil.disk_usage(directory).free
    if free < required:
        raise RuntimeError(f"Insufficient temporary disk space: need {required / 1024**3:.2f} GiB, available {free / 1024**3:.2f} GiB. Use a larger --temp-dir or --source-dir.")


def download(item, target):
    credentials_json = os.environ.get("GOOGLE_DRIVE_CREDENTIALS_JSON")
    if credentials_json:
        import google.auth
        from google.auth.transport.requests import AuthorizedSession
        try:
            info = json.loads(credentials_json)
            if info.get("type") not in ("service_account", "authorized_user"):
                raise ValueError()
            credentials, _ = google.auth.load_credentials_from_dict(info, scopes=["https://www.googleapis.com/auth/drive.readonly"])
        except Exception:
            raise RuntimeError("Invalid Google Drive credentials JSON") from None
        try:
            with AuthorizedSession(credentials) as session:
                with session.get(f"https://www.googleapis.com/drive/v3/files/{item['drive_id']}", params={"alt": "media", "supportsAllDrives": "true"}, stream=True, timeout=(30, 180)) as response:
                    if response.status_code != 200:
                        raise RuntimeError(f"Google Drive refused download (HTTP {response.status_code}). Check sharing, API access and Google download quota; this tool cannot bypass quotas.")
                    if "text/html" in response.headers.get("Content-Type", ""):
                        raise RuntimeError("Google Drive returned HTML instead of media; check access and download quota.")
                    with target.open("wb") as stream:
                        for chunk in response.iter_content(chunk_size=1024 * 1024):
                            stream.write(chunk)
        except RuntimeError:
            raise
        except Exception:
            raise RuntimeError("Authenticated Google Drive download failed. Check credentials, network and provider quota.") from None
    else:
        import gdown
        try:
            result = gdown.download(id=item["drive_id"], output=str(target), quiet=True, use_cookies=False)
        except Exception:
            raise RuntimeError("Public Google Drive download failed. Check sharing and download quota, use authorized API credentials, or provide --source-dir. This tool cannot bypass quotas.") from None
        if not result:
            raise RuntimeError("Google Drive did not return a file; check sharing and download quota.")


def validate_source(path, item):
    with path.open("rb") as stream:
        beginning = stream.read(512).lstrip().lower()
    if beginning.startswith((b"<!doctype html", b"<html", b"<?xml")):
        raise ValueError("Source is an HTML/XML error page, not an MP4; check Google access and quota")
    info = probe(path)
    if not any(s["codec_type"] == "video" for s in info["streams"]):
        raise ValueError("Source has no video")
    if item.get("mode") == "full":
        duration = float(info["format"]["duration"])
        if not math.isfinite(duration) or duration <= 0:
            raise ValueError("Source duration must be finite and positive")
        item.update(duration=duration, source_has_audio=any(s["codec_type"] == "audio" for s in info["streams"]))
        if item["group"] != "broll" and not item["source_has_audio"]:
            raise ValueError("Recording requires an audio stream")
    if float(info["format"]["duration"]) + 0.1 < item["start"] + item["duration"]:
        raise ValueError("Source is too short for the requested excerpt")


def encode(source, item, stage):
    if item.get("mode") == "full":
        return encode_full(source, item, stage)
    for role, name in item["outputs"].items():
        target = stage / Path(name).name
        offset = 0
        if role == "poster":
            offset = min(3, max(0, item["duration"] - 0.1))
        elif role == "preview":
            offset = min(5, max(0, item["duration"] - 5))
        command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(item["start"] + offset), "-i", str(source), "-map", "0:v:0", "-vf", "scale=-2:720", "-threads", "2"]
        if role == "poster":
            command += ["-frames:v", "1", "-q:v", "3"]
        else:
            command += ["-t", str(min(5, item["duration"]) if role == "preview" else item["duration"]), "-c:v", "libx264", "-preset", "fast", "-crf", "24", "-maxrate", "4M", "-bufsize", "8M", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-fs", str(LIMIT)]
            if role == "video" and item["group"] == "presentations":
                command += ["-map", "0:a:0", "-c:a", "aac", "-b:a", "96k"]
            else:
                command += ["-an"]
        run(command + [str(target)])
        validate_output(target, role, item)


def encode_full(source, item, stage):
    for role, name in item["outputs"].items():
        target = stage / Path(name).name
        offset = min(3, max(0, item["duration"] - 0.1)) if role == "poster" else 0
        command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(offset), "-i", str(source), "-map", "0:v:0", "-vf", "scale=-2:720", "-threads", "2"]
        if role == "poster":
            run(command + ["-frames:v", "1", "-q:v", "3", str(target)])
        else:
            duration = min(5, item["duration"]) if role == "preview" else item["duration"]
            audio = role == "video" and item["source_has_audio"]
            options = ["-c:v", "libx264", "-preset", "fast", "-pix_fmt", "yuv420p", "-movflags", "+faststart"]
            if role == "preview":
                options += ["-t", str(duration)]
            options += ["-map", "0:a:0", "-c:a", "aac", "-b:a", "96k"] if audio else ["-an"]
            bitrate = int(LIMIT * 8 * 0.92 / duration) - (96000 if audio else 0)
            if bitrate < 16000:
                raise ValueError("Recording is too long for a usable complete web copy below 95 MiB")
            maxrate = min(4000000, bitrate)
            run(command + options + ["-crf", "24", "-maxrate", str(maxrate), "-bufsize", str(maxrate * 2), str(target)])
            if target.stat().st_size >= LIMIT:
                # Budget for audio and mux overhead; two passes bound the complete recording.
                passlog = str(stage / (role + "-pass"))
                for pass_number in (1, 2):
                    rate = ["-b:v", str(bitrate), "-pass", str(pass_number), "-passlogfile", passlog]
                    if pass_number == 1:
                        run(command + ["-c:v", "libx264", "-preset", "fast", "-pix_fmt", "yuv420p"] + rate + ["-an", "-f", "null", os.devnull])
                    else:
                        run(command + options + rate + [str(target)])
        validate_output(target, role, item)


def install_outputs(stage, item, root):
    # Roll back the set if a rename fails or the process is interrupted.
    backups, installed = {}, []
    try:
        for name in item["outputs"].values():
            target = root / name
            target.parent.mkdir(parents=True, exist_ok=True)
            if target.exists():
                backup = stage / (target.name + ".previous")
                os.replace(target, backup)
                backups[target] = backup
            os.replace(stage / target.name, target)
            installed.append(target)
    except BaseException:
        for target in installed:
            target.unlink(missing_ok=True)
        for target, backup in backups.items():
            os.replace(backup, target)
        raise


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mode", choices=["full", "highlights"], default="full")
    parser.add_argument("--inventory", type=Path, default=ROOT / "media/video-inventory.json")
    parser.add_argument("--manifest", type=Path, default=ROOT / "media/import-manifest.json")
    parser.add_argument("--root", type=Path, default=ROOT, help="Repository output root")
    parser.add_argument("--source-dir", type=Path)
    parser.add_argument("--temp-dir", type=Path, help="Existing directory with room for one original")
    parser.add_argument("--group", choices=["presentations", "interviews", "broll", "keynotes", "all"], default="all")
    parser.add_argument("--only", help="One Drive ID, filename stem or manifest slug")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--dry-run", action="store_true", help="Print plan without network, credentials or writes")
    args = parser.parse_args(argv)
    try:
        items = load_inventory(args.inventory, args.root) if args.mode == "full" else load_manifest(args.manifest, args.root)
        items = [i for i in items if (args.group == "all" or i["group"] == args.group) and (not args.only or args.only in (i["slug"], i["drive_id"], Path(i["filename"]).stem))]
        if not items:
            raise ValueError("No sources match the selection")
        if args.dry_run:
            for i in items:
                extent = "complete recording" if args.mode == "full" else f"{i['start']}s + {i['duration']}s"
                print(f"{i['slug']}: {i['filename']} ({i['size']} bytes), {extent} -> {', '.join(i['outputs'].values())}")
            return 0
        for binary in ("ffmpeg", "ffprobe"):
            if not shutil.which(binary):
                raise RuntimeError(f"Required executable missing: {binary}")
        output_dir = args.root / "assets/media"
        output_dir.mkdir(parents=True, exist_ok=True)
        report_path = output_dir / ("video-catalog.json" if args.mode == "full" else "import-report.json")
        try:
            records = json.loads(report_path.read_text())["sources"]
            if not isinstance(records, dict):
                raise ValueError("Invalid report records")
        except (OSError, ValueError, KeyError, TypeError):
            records = {}
        failed = False
        for item in items:
            slug = item["slug"]
            key = item["drive_id"] if args.mode == "full" else slug
            if not args.force and complete(item, records.get(key), args.root):
                print(f"SKIP {slug}: verified complete")
                continue
            record = {"source_id": item["drive_id"], "outputs": item["outputs"], "start": item["start"], "duration": item.get("duration"), "fingerprint": fingerprint(item)}
            if args.mode == "full":
                record.update(group=item["group"], filename=item["filename"])
            try:
                reserve = 32 * 1024 * 1024 + sum(8 * 1024 * 1024 if role == "poster" else min(LIMIT, 8 * 1024 * 1024 + (min(5, item.get("duration", 0)) if role == "preview" else item.get("duration", 0)) * 600000) for role in item["outputs"])
                if args.mode == "full":
                    reserve = 2 * LIMIT + 48 * 1024 * 1024
                preflight(output_dir, reserve)
                with tempfile.TemporaryDirectory(prefix=".import-", dir=output_dir) as stage_dir:
                    stage = Path(stage_dir)
                    if args.source_dir:
                        original = item["filename"].removeprefix("Copy of ")
                        candidates = [args.source_dir / item["filename"], args.source_dir / original, args.source_dir / ("Copy of " + original)]
                        source = next((p for p in candidates if p.is_file()), None)
                        if source is None:
                            raise ValueError(f"Local source missing: {item['filename']} or Copy of {item['filename']}")
                        if args.mode == "full" and source.stat().st_size != item["size"]:
                            raise ValueError("Local source size differs from inventory; verify the original file and inventory version")
                        validate_source(source, item)
                        encode(source, item, stage)
                    else:
                        temp_parent = args.temp_dir or Path(tempfile.gettempdir())
                        preflight(temp_parent, item["size"] + 64 * 1024 * 1024 + (reserve if os.stat(temp_parent).st_dev == os.stat(output_dir).st_dev else 0))
                        with tempfile.TemporaryDirectory(prefix="efds-original-", dir=temp_parent) as raw_dir:
                            source = Path(raw_dir) / item["filename"]
                            download(item, source)
                            if source.stat().st_size != item["size"]:
                                raise ValueError("Downloaded size differs from the source inventory; check source version, access and provider quota")
                            validate_source(source, item)
                            encode(source, item, stage)
                    hashes = {role: digest(stage / Path(name).name) for role, name in item["outputs"].items()}
                    install_outputs(stage, item, args.root)
                record.update(status="ready", sha256=hashes, duration=item["duration"])
                if args.mode == "full":
                    record.update(source_has_audio=item["source_has_audio"], bytes={role: (args.root / name).stat().st_size for role, name in item["outputs"].items()})
                print(f"READY {slug}")
            except (Exception, KeyboardInterrupt) as error:
                failed = True
                record.update(status="failed", error=str(error) or "Interrupted")
                print(f"FAILED {slug}: {record['error']}", file=sys.stderr)
                if isinstance(error, KeyboardInterrupt):
                    records[key] = record
                    write_report(report_path, records)
                    return 130
            records[key] = record
            write_report(report_path, records)
        return 1 if failed else 0
    except (ValueError, RuntimeError, OSError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1


def write_report(path, records):
    temporary = path.with_suffix(".json.tmp")
    temporary.write_text(json.dumps({"version": 1, "sources": records}, indent=2) + "\n")
    os.replace(temporary, path)


def interrupt_import(_signum, _frame):
    raise KeyboardInterrupt()


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, interrupt_import)
    sys.exit(main())
