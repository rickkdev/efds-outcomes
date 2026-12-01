import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { TABLES, MEDIA, PRESENTATIONS } from '../data.js';

const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
const inventory = (await readJson('media/video-inventory.json')).videos.filter(source => source.group === 'presentations');
const catalog = await readJson('assets/media/video-catalog.json');
const coverage = await readJson('media/local-presentation-coverage.json');
assert.equal(inventory.length, 8);
assert.equal(coverage.found, 8);
for (const source of inventory) {
  const record = catalog.sources[source.id];
  assert.equal(record?.status, 'ready', source.name);
  const code = /C\d+/.exec(source.name)[0];
  const original = coverage.recordings.find(item => item.sourceId === source.id);
  assert.equal(original.bytes, source.bytes, source.name);
  assert.equal(original.status, 'matched');
  const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', record.outputs.video]));
  assert.ok(Math.abs(Number(info.format.duration) - original.durationSeconds) < 0.3, `${code} complete video duration`);
  assert.ok(info.streams.some(stream => stream.codec_type === 'audio'), `${code} audio`);
  for (const path of Object.values(record.outputs)) assert.ok((await stat(path)).size > 0, path);
  const transcript = await readJson(`media/transcripts/presentations-copy-of-${code.toLowerCase()}-mp4.json`);
  assert.equal(transcript.source.id, source.id);
  assert.equal(transcript.complete, true);
  assert.equal(transcript.audioFormat, 'Local original recording');
  assert.ok(Math.abs(transcript.durationSeconds - original.durationSeconds) < 0.3);
  let end = 0;
  for (const chunk of transcript.chunks) {
    assert.equal(chunk.startSeconds, end, `${code} contiguous transcription`);
    end = chunk.endSeconds;
  }
  assert.equal(end, transcript.durationSeconds, `${code} transcription reaches end`);
  assert.ok((await readFile(record.captions, 'utf8')).startsWith('WEBVTT\n'));
  assert.ok((await readFile(record.transcript, 'utf8')).includes('-->'));
  const table = TABLES.find(table => table.presentationDetail.recording === code);
  if (code === 'C7652') {
    assert.equal(table, undefined, 'Microphone test has no outcome page');
    continue;
  }
  assert.ok(table, `${code} coverage explained`);
  for (const chapter of table.presentationDetail.chapters) assert.ok(chapter.start < record.duration, `${code} chapter timestamp`);
  const presentation = PRESENTATIONS[table.slug];
  assert.ok(presentation, `${code} assigned presentation`);
  assert.ok(MEDIA[presentation.media].sourceUrl.includes(`/d/${source.id}/`));
  console.log(`${code}: full video, audio, transcript, captions, and chapter timestamps verified`);
}
console.log('All eight source recordings verified; seven have assigned full presentations.');
