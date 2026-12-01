# Import website media

The default `full` mode imports every recording in `media/video-inventory.json`. The inventory contains 161 Drive originals across presentations, interviews, b-roll and keynotes, about 100 GB in total. Each original is downloaded sequentially, converted into a complete web copy, then removed before the next download. Drive keeps the camera masters. This is a web-copy importer, not a 100 GB raw archive in Git.

Install Python 3.10+, FFmpeg (including ffprobe), and the Python dependencies:

```sh
python3 -m pip install -r scripts/media-requirements.txt
python3 scripts/import-media.py --dry-run
python3 scripts/import-media.py --group presentations
python3 scripts/import-media.py --only C7654
```

`--dry-run` prints every selected recording without network access, credentials or writes. `--inventory /path/to/inventory.json` selects another version-1 inventory with a `videos` list. Each entry supplies `group`, `id`, `name` and positive `bytes`. IDs and case-insensitive output paths must be unique. `--group` accepts `all`, `presentations`, `interviews`, `broll` or `keynotes`. `--only` accepts a Drive ID or original filename stem.

Public downloads use gdown without browser cookies. Google may refuse a download because of sharing restrictions or quota. The importer does not bypass restrictions. For authenticated downloads, set `GOOGLE_DRIVE_CREDENTIALS_JSON` using a secret manager with service-account or authorized-user JSON credentials. The importer uses the read-only Drive scope and sends tokens only in HTTP headers. Enable the Google Drive API for that credential's project. A service account needs the files shared with its email address; authorized-user credentials need Drive read access. Authentication does not remove Google's quotas. Do not put credentials in the inventory, command arguments or repository.

## Local originals and disk space

```sh
python3 scripts/import-media.py --source-dir /path/to/originals
python3 scripts/import-media.py --temp-dir /path/to/large-volume
```

Local mode reads originals in place without credentials or network access. The folder may contain the inventory filename, its `Copy of ` counterpart, or the original without that prefix. One source is processed at a time. Before downloading, the importer checks space for that original plus staging and safety reserve. The largest original is about 6.8 GB. A larger temporary volume or GitHub Actions runner is needed when local disk is insufficient. Capacity is checked on the actual source and output volumes; shared volumes account for both reservations.

## Complete outputs and resume

Full mode creates `assets/media/full/GROUP/STEM.mp4`, `STEM-poster.jpg` and `STEM-preview.mp4`. The complete recording uses H.264 at 720 pixels high, AAC 96k audio and MP4 faststart. Presentations, interviews and keynotes require audio. B-roll retains audio when present. Posters are JPEGs and previews are muted, up to five seconds long. Stem names come from sanitized original filenames; collisions fail before processing.

Every file must be below 95 MiB, under GitHub's 100 MiB file limit. The encoder budgets bitrate from the full source duration and reserves room for audio and mux overhead. If the result still exceeds the limit, a bounded two-pass bitrate encode retries the complete duration. The importer never marks a truncated full recording ready. Very long recordings may have visibly lower quality at this file-size budget, or fail when the bitrate would be unusably low. Even small web copies across all 161 sources can add substantial repository size and history; the raw masters remain on Drive.

`assets/media/video-catalog.json` has version 1 and a `sources` object keyed by public Drive ID. Each attempted entry records readiness or failure, group, original filename, output paths, duration, output byte sizes, encoding fingerprint and SHA-256 hashes. No credentials or authenticated URLs are included. The site's player can match a Drive ID to a ready complete web copy. Only ready records represent successful imports.

Resume skips an output set only after its fingerprint, hashes, probed codec, complete duration and audio match the catalog. `--force` rebuilds it. Partial selections preserve other catalog entries. A failed replacement retains prior files but marks that attempt failed, so stale assets are never counted as a newly successful import. The command exits nonzero if any selected source fails. Each source's complete output set is validated before replacement, with rollback on rename errors or handled interruption. A power loss or forced kill during replacement may require a rerun; keep Git history or backups for valuable existing assets.

## Existing highlight mode

```sh
python3 scripts/import-media.py --mode highlights --dry-run
python3 scripts/import-media.py --mode highlights --group presentations --only ai-security
```

Highlights still use `media/import-manifest.json`, or `--manifest`. Presentations produce the existing 25-second excerpt, poster and muted five-second preview. B-roll produces its first six seconds without audio. Their paths and `assets/media/import-report.json` remain separate from full recordings. Highlights support `presentations`, `broll` and `all` groups.

## GitHub Actions

Commit the importer, requirements, inventory, highlight manifest and workflow to the target repository through your normal process. Optionally add the repository Actions secret `GDRIVE_CREDENTIALS_JSON`. Leave it unset for public downloads.

Run **Actions → Import website media → Run workflow** on the desired branch. Choose `full` (default) or `highlights`, a group, optional source selector and force setting. The workflow processes recordings sequentially within a six-hour job limit. If a batch exceeds that limit, retain its artifact and use narrower groups or source selections for follow-up runs. A GitHub remote and enabled Actions are required; neither has been verified by this local implementation.

On success the workflow pushes a new `media-import/RUN_ID-RUN_ATTEMPT` branch with processed MP4/JPEG assets and JSON catalogs/reports. It uses no force push, opens no PR and performs no merge. It requires Actions contents-write permission, which organization policy may restrict. Review the branch before integrating it. On failure it retains completed nested outputs and catalogs as an Actions artifact and does not push a branch. No raw originals, temporary staging files or credentials are uploaded. An API credential may be necessary if Google denies public access; the workflow cannot resolve provider quota restrictions itself.

Run the focused real-FFmpeg verification without downloading any recordings:

```sh
python3 -m unittest discover -s scripts -p 'test_import_media.py' -v
```
