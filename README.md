# Ethereum Forward Defense Summit outcomes

A static outcomes archive with eight table pages, a one-minute documentary summit film, presentation windows, and a full-recording library.

Run `npm run dev` and open http://localhost:5173. Run `npm run build` to create the deployable static site in `dist/`.

Content lives in `data.js`. Each table separates presented ideas, continuation recommendations, and evidence limitations. Media paths live in the `MEDIA` registry. The site uses native browser video controls and does not require external application services.

The one-minute aftermovie combines six real summit voices, quick summit impressions, mechanical click accents, and licensed jazz. It has no added room-noise bed. `media/aftermovie-edit.json` stores every source ID and contiguous speech range, along with independent picture and dialogue timelines, musical accents, and timed English captions. Interview captions are also preserved in the supplied reels.

To regenerate the aftermovie, install Python Pillow in an isolated environment and run `python scripts/edit-aftermovie.py` with FFmpeg on the path. The compressed source shots are included. The Future Threats PDF is linked from its table page.

All eight presentation originals are accounted for in `media/local-presentation-coverage.json`. Seven full talks play on their table pages, with timestamped explanations, outcomes, and automatic captions. Every table has a copy-for-AI button that copies its complete page content, full presentation and related interview transcripts, source notes, follow-ups, recording metadata, and source links. `npm run build` regenerates these text dumps in `assets/knowledge/` using the current page data and `media/table-source-notes.json`. The recordings library also includes C7652, a 45-second microphone-test clip. The substantive Protocol & Infrastructure presentation is still missing. Wallet presentation attribution remains provisional, and its clip starts mid-discussion.

Run `npm run test:presentations` to check full video durations, audio, transcript coverage, caption files, and chapter timestamps against the source inventory. The original source files remain outside the repository. To regenerate local transcripts, place originals under their inventory filenames in a source directory and run `python3 scripts/transcribe-spoken-sources.py --group presentations --source-dir <directory> --output <transcript-directory>`. After importing full videos, run `python3 scripts/publish-presentation-transcripts.py --transcripts <transcript-directory>` to publish text and captions. These are automatic transcripts of room audio, not reviewed quotations.

## Media workflow

Run `npm run media:plan` to inspect all 161 Drive recordings. `npm run media:import` downloads each original sequentially and retains a complete web-ready copy, poster, and muted preview. The full import is about 100 GB of source downloads, so use the manual GitHub Actions workflow or a larger temporary volume. The [media import guide](docs/media-import.md) covers authenticated Drive imports, local originals, and the manual GitHub Actions workflow. Successful imports automatically enable full on-site presentation players and the recordings library. Use `--mode highlights` for the separate short-excerpt import.

Run `npm run film:transcribe` to retrieve compact Drive audio streams and produce timestamped automatic transcripts in `.audit/transcripts/`. The completed archive is saved in `media/transcripts/` with a coverage report for all 14 interviews, eight presentation recordings, and three keynotes. The command resumes completed sources and processes bounded chunks. It requires yt-dlp, whisper.cpp, and the large-v3-turbo model; paths can be configured through its CLI flags. Room recordings can be difficult to transcribe, so review automatic text before publishing it. Run `npm run film:render` with Pillow and FFmpeg installed to rebuild the real-voice film from its edit list. No speech-generation API is used. Music credits and licensing are recorded in `assets/media/music/LICENSE.txt`, the film, and the website player.

## Interview clips and transcripts

All 14 short interview reels have complete web copies, quotes beside their clips, and five placements throughout the home page. Related table pages and the hot-takes recordings library reuse the same clip and quote pairs. `interviews.js` stores the editorial quotes, source IDs, playback timestamps, topic associations, and placements. The “Hear the quote” buttons seek within the complete clip.

Timestamped interview transcripts are saved permanently in `media/transcripts/interviews-copy-of-vertical-reel-*.json`, `.txt`, and `.vtt`. JSON preserves source metadata and timed segments for later reuse. Text and automatic captions are also published beside the playable clips under `assets/media/full/interviews/`. Each interview has a transcript download. The original ZIPs remain in Downloads.

Run `npm run interviews:import` to regenerate the web clips and transcripts from the local interview ZIPs. The importer matches originals against `media/video-inventory.json`, processes one original at a time, and resumes verified outputs. It selects thumbnail frames near each quote, writes `assets/media/interview-catalog.json` and `media/local-interview-coverage.json`, and merges interviews into the site’s video catalog while preserving other recording groups. Run `npm run test:interviews` to verify all clips, full-duration audio, portrait frames, complete transcripts, captions, and the quoted passages at their linked times. This local workflow needs FFmpeg, whisper.cpp, and the large-v3-turbo model used by the existing transcription script.
