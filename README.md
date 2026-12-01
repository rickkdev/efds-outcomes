# Ethereum Forward Defense Summit outcomes

A static outcomes archive with eight table pages, a one-minute documentary summit film, presentation windows, and a full-recording library.

Run `npm run dev` and open http://localhost:5173. Run `npm run build` to create the deployable static site in `dist/`.

Content lives in `data.js`. Each table separates presented ideas, continuation recommendations, and evidence limitations. Media paths live in the `MEDIA` registry. The site uses native browser video controls and does not require external application services.

The one-minute aftermovie combines six real summit voices, quick summit impressions, mechanical click accents, and licensed jazz. It has no added room-noise bed. `media/aftermovie-edit.json` stores every source ID and contiguous speech range, along with independent picture and dialogue timelines, musical accents, and timed English captions. Interview captions are also preserved in the supplied reels.

To regenerate the aftermovie, install Python Pillow in an isolated environment and run `python scripts/edit-aftermovie.py` with FFmpeg on the path. The compressed source shots are included. The Future Threats PDF is linked from its table page.

The Protocol & Infrastructure table is explicitly marked as missing source material. Wallet presentation attribution remains provisional.

## Media workflow

Run `npm run media:plan` to inspect all 161 Drive recordings. `npm run media:import` downloads each original sequentially and retains a complete web-ready copy, poster, and muted preview. The full import is about 100 GB of source downloads, so use the manual GitHub Actions workflow or a larger temporary volume. The [media import guide](docs/media-import.md) covers authenticated Drive imports, local originals, and the manual GitHub Actions workflow. Successful imports automatically enable full on-site presentation players and the recordings library. Use `--mode highlights` for the separate short-excerpt import.

Run `npm run film:transcribe` to retrieve compact Drive audio streams and produce timestamped automatic transcripts in `.audit/transcripts/`. The completed archive is saved in `media/transcripts/` with a coverage report for all 14 interviews, eight presentation recordings, and three keynotes. The command resumes completed sources and processes bounded chunks. It requires yt-dlp, whisper.cpp, and the large-v3-turbo model; paths can be configured through its CLI flags. Room recordings can be difficult to transcribe, so review automatic text before publishing it. Run `npm run film:render` with Pillow and FFmpeg installed to rebuild the real-voice film from its edit list. No speech-generation API is used. Music credits and licensing are recorded in `assets/media/music/LICENSE.txt`, the film, and the website player.
