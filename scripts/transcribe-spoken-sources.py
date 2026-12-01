#!/usr/bin/env python3
"""Retrieve Drive playback audio and transcribe every spoken source with bounded disk use."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
import subprocess
import tempfile
import time

YTDLP = '/Users/rickkdev/.codex/plugins/cache/reelscribe/reelscribe/0.2.1/skills/transcribe-reel/.venv/bin/yt-dlp'
WHISPER = '/opt/homebrew/bin/whisper-cli'
MODEL = '/Users/rickkdev/.cache/reelscribe/models/ggml-large-v3-turbo.bin'
FFMPEG = '/opt/homebrew/bin/ffmpeg'
FFPROBE = '/opt/homebrew/bin/ffprobe'


def run(command):
    result = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if result.returncode:
        # Downloader errors can include temporary signed playback URLs.
        detail = re.sub(r'https?://\S+', '[URL]', result.stderr)[-600:]
        raise RuntimeError(f'{Path(command[0]).name} exited {result.returncode}: {detail.strip()}')
    return result.stdout


def stamp(milliseconds, separator='.'):
    milliseconds = round(milliseconds)
    seconds, ms = divmod(milliseconds, 1000)
    minutes, seconds = divmod(seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return f'{hours:02}:{minutes:02}:{seconds:02}{separator}{ms:03}'


def save(path, value):
    temporary = path.with_suffix(path.suffix + '.tmp')
    temporary.write_text(json.dumps(value, indent=2) + '\n')
    temporary.replace(path)


def transcribe(source, output, temp, tool_paths):
    slug = re.sub(r'[^a-z0-9]+', '-', source['name'].lower()).strip('-')
    base = output / f"{source['group']}-{slug}"
    final = base.with_suffix('.json')
    if final.exists():
        previous = json.loads(final.read_text())
        same_input = not tool_paths.source_dir or previous.get('audioFormat') == 'Local original recording'
        if same_input and previous.get('complete') and previous.get('source', {}).get('id') == source['id'] and all(base.with_suffix(extension).exists() for extension in ('.txt', '.vtt')):
            return previous
    audio = tool_paths.source_dir / source['name'] if tool_paths.source_dir else temp / 'source.m4a'
    if not tool_paths.source_dir:
        run([tool_paths.yt_dlp, '--no-playlist', '--quiet', '--no-warnings', '--retries', '2', '-f', '140', '-o', str(audio), source['url']])
    elif audio.stat().st_size != source['bytes']:
        raise ValueError('Local source size differs from inventory')
    duration = float(run([tool_paths.ffprobe, '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(audio)]).strip())
    segments = []
    chunks = []
    for start in range(0, int(duration) + 1, 60):
        if start >= duration:
            break
        wav = temp / 'chunk.wav'
        chunk = temp / 'transcription'
        run([tool_paths.ffmpeg, '-v', 'error', '-y', '-ss', str(start), '-i', str(audio), '-t', '60', '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', str(wav)])
        print(f"transcribing {source['name']} {start:.0f}-{min(start+60,duration):.0f}s", flush=True)
        run([tool_paths.whisper, '-m', tool_paths.model, '-f', str(wav), '-l', 'en', '-oj', '-of', str(chunk), '-t', '6', '-np'])
        data = json.loads(chunk.with_suffix('.json').read_text())
        chunk_segments = data.get('transcription')
        if chunk_segments is None:
            raise RuntimeError('Whisper result lacks transcription array')
        for entry in chunk_segments:
            text = entry['text'].strip()
            if text:
                segments.append({'startMs': entry['offsets']['from'] + start * 1000, 'endMs': min(entry['offsets']['to'] + start * 1000, round(duration * 1000)), 'text': text})
        chunks.append({'startSeconds': start, 'endSeconds': min(start + 60, duration), 'segments': len(chunk_segments)})
        wav.unlink()
        chunk.with_suffix('.json').unlink()
    result = {'source': source, 'audioFormat': 'Local original recording' if tool_paths.source_dir else 'Drive playback format 140 (AAC)', 'durationSeconds': duration, 'model': Path(tool_paths.model).name, 'engine': 'whisper.cpp', 'language': 'en', 'automaticTranscript': True, 'complete': True, 'chunks': chunks, 'segments': segments}
    save(final, result)
    base.with_suffix('.txt').write_text('\n'.join(f"[{stamp(x['startMs'])} --> {stamp(x['endMs'])}] {x['text']}" for x in segments) + '\n')
    base.with_suffix('.vtt').write_text('WEBVTT\n\n' + '\n\n'.join(f"{stamp(x['startMs'])} --> {stamp(x['endMs'])}\n{x['text']}" for x in segments) + '\n')
    # Verify all three durable outputs before removing the downloaded audio.
    assert json.loads(final.read_text())['complete'] and base.with_suffix('.vtt').exists() and base.with_suffix('.txt').exists()
    if not tool_paths.source_dir:
        audio.unlink()
    print(f"complete {source['name']} {duration:.1f}s {len(segments)} segments", flush=True)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path.cwd())
    parser.add_argument('--source-dir', type=Path, help='Directory of local originals named as in the inventory')
    parser.add_argument('--output', type=Path, help='Transcript output directory')
    parser.add_argument('--group', choices=['interviews', 'presentations', 'keynotes'], help='Transcribe one source group')
    parser.add_argument('--yt-dlp', default=YTDLP, help='yt-dlp executable path')
    parser.add_argument('--whisper', default=WHISPER, help='whisper-cli executable path')
    parser.add_argument('--model', default=MODEL, help='whisper.cpp model path')
    parser.add_argument('--ffmpeg', default=FFMPEG, help='ffmpeg executable path')
    parser.add_argument('--ffprobe', default=FFPROBE, help='ffprobe executable path')
    args = parser.parse_args()
    videos = json.loads((args.root / 'media/video-inventory.json').read_text())['videos']
    inventory = [source for source in videos if source['group'] in ('interviews', 'presentations', 'keynotes')]
    if args.group:
        inventory = [source for source in inventory if source['group'] == args.group]
    inventory.sort(key=lambda x: ({'interviews': 0, 'presentations': 1, 'keynotes': 2}[x['group']], x['name']))
    output = args.output or args.root / '.audit/transcripts'
    output.mkdir(parents=True, exist_ok=True)
    report = {'automaticTranscripts': True, 'sourcesExpected': len(inventory), 'sources': [], 'startedAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
    with tempfile.TemporaryDirectory(prefix='efds-transcribe-') as directory:
        for source in inventory:
            try:
                result = transcribe(source, output, Path(directory), args)
                counts = Counter(x['text'].strip().lower() for x in result['segments'])
                warnings = []
                if source['group'] != 'interviews':
                    warnings.append('Room-recorded speech; listen before publishing exact wording.')
                if any(count >= 4 for count in counts.values()):
                    warnings.append('Repeated phrases detected; may include silence hallucinations or microphone setup.')
                report['sources'].append({'id': source['id'], 'name': source['name'], 'group': source['group'], 'status': 'complete', 'durationSeconds': result['durationSeconds'], 'segments': len(result['segments']), 'reviewWarnings': warnings})
            except Exception as error:
                print(f"failed {source['name']}: {error}", flush=True)
                report['sources'].append({'id': source['id'], 'name': source['name'], 'group': source['group'], 'status': 'failed', 'error': str(error)})
                for path in Path(directory).iterdir():
                    if path.is_file():
                        path.unlink()
            report['sourcesComplete'] = sum(x['status'] == 'complete' for x in report['sources'])
            save(output / 'coverage.json', report)
    report['complete'] = report['sourcesComplete'] == len(inventory)
    report['groupCounts'] = {group: {'expected': sum(x['group'] == group for x in inventory), 'complete': sum(x['group'] == group and x['status'] == 'complete' for x in report['sources'])} for group in ('interviews', 'presentations', 'keynotes')}
    report['totalDurationSeconds'] = sum(x.get('durationSeconds', 0) for x in report['sources'])
    report['completedAt'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    save(output / 'coverage.json', report)
    return 0 if report['complete'] else 1


if __name__ == '__main__':
    raise SystemExit(main())
