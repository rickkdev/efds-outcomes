#!/usr/bin/env python3
"""Publish full presentation transcripts and captions beside imported recordings."""
import argparse
import json
from pathlib import Path
import shutil


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--transcripts', type=Path, default=Path('media/transcripts'))
    args = parser.parse_args()
    root = Path(__file__).resolve().parent.parent
    catalog_path = root / 'assets/media/video-catalog.json'
    catalog = json.loads(catalog_path.read_text())
    inventory = json.loads((root / 'media/video-inventory.json').read_text())['videos']
    sources = [source for source in inventory if source['group'] == 'presentations']
    publications = []
    for source in sources:
        record = catalog['sources'][source['id']]
        if record['status'] != 'ready':
            raise ValueError(f"Full recording not ready: {source['name']}")
        slug = source['name'].lower().replace(' ', '-').replace('.', '-')
        transcript = args.transcripts / f'presentations-{slug}.json'
        data = json.loads(transcript.read_text())
        if not data['complete'] or data['source']['id'] != source['id']:
            raise ValueError(f'Incomplete or mismatched transcript: {transcript}')
        if abs(data['durationSeconds'] - record['duration']) > 0.3:
            raise ValueError(f'Transcript duration differs from video: {transcript}')
        for segment in data['segments']:
            if not 0 <= segment['startMs'] < segment['endMs'] <= data['durationSeconds'] * 1000 + 1:
                raise ValueError(f'Invalid transcript timestamp: {transcript}')
        for extension in ('.txt', '.vtt'):
            if not transcript.with_suffix(extension).is_file():
                raise ValueError(f'Missing transcript format: {transcript.with_suffix(extension)}')
        publications.append((record, transcript))
    for record, transcript in publications:
        video = root / record['outputs']['video']
        for extension in ('.json', '.txt', '.vtt'):
            source = transcript.with_suffix(extension)
            archive = root / 'media/transcripts' / source.name
            if source.resolve() != archive.resolve():
                shutil.copyfile(source, archive)
            if extension != '.json':
                shutil.copyfile(source, video.with_suffix(extension))
        record['captions'] = str(video.with_suffix('.vtt').relative_to(root))
        record['transcript'] = str(video.with_suffix('.txt').relative_to(root))
        if record['filename'] == 'Copy of C7652.MP4':
            record['title'] = 'Unassigned microphone test · C7652'
            record['description'] = 'Complete 45-second source clip. Room audio and microphone testing; no substantive table presentation identified.'
    catalog_path.write_text(json.dumps(catalog, indent=2) + '\n')
    coverage_path = root / 'media/transcripts/coverage.json'
    coverage = json.loads(coverage_path.read_text())
    refreshed = json.loads((args.transcripts / 'coverage.json').read_text())
    replacements = {source['id']: source for source in refreshed['sources']}
    coverage['sources'] = [replacements.get(source['id'], source) for source in coverage['sources']]
    coverage['totalDurationSeconds'] = sum(source.get('durationSeconds', 0) for source in coverage['sources'])
    coverage_path.write_text(json.dumps(coverage, indent=2) + '\n')
    print(f'Published {len(publications)} complete presentation transcripts and caption tracks.')


if __name__ == '__main__':
    main()
