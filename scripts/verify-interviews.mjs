import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { INTERVIEWS } from '../interviews.js';
import { TABLES } from '../data.js';

const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const inventory = (await readJson('media/video-inventory.json')).videos.filter(source => source.group === 'interviews');
const catalog = await readJson('assets/media/video-catalog.json');
assert.equal(INTERVIEWS.length, inventory.length);
assert.deepEqual(new Set(INTERVIEWS.map(interview => interview.id)), new Set(inventory.map(source => source.id)));
assert.equal(new Set(INTERVIEWS.map(interview => interview.reel)).size, inventory.length);
assert.equal(new Set(INTERVIEWS.map(interview => interview.placement)).size, 5);
for (const interview of INTERVIEWS) {
  const source = inventory.find(source => source.id === interview.id);
  const record = catalog.sources[interview.id];
  assert.equal(record?.status, 'ready', source.name);
  assert.equal(record.group, 'interviews');
  assert.ok(interview.table === null || TABLES.some(table => table.slug === interview.table), `${interview.reel} related table`);
  assert.ok(interview.start >= 0 && interview.start < interview.end && interview.end <= record.duration + 0.3, `${interview.reel} quote range`);
  for (const path of Object.values(record.outputs)) assert.ok((await stat(path)).size > 0, path);
  const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', record.outputs.video]));
  const video = info.streams.find(stream => stream.codec_type === 'video');
  assert.ok(video.height > video.width, `${interview.reel} portrait frame`);
  assert.ok(info.streams.some(stream => stream.codec_type === 'audio'), `${interview.reel} audio`);
  assert.ok(Math.abs(Number(info.format.duration) - record.duration) < 0.3, `${interview.reel} full duration`);
  const transcript = await readJson(`media/transcripts/interviews-copy-of-vertical-reel-${interview.reel.toLowerCase()}-mp4.json`);
  assert.equal(transcript.source.id, interview.id);
  assert.equal(transcript.source.bytes, source.bytes);
  assert.equal(transcript.audioFormat, 'Local original recording');
  assert.equal(transcript.complete, true);
  assert.ok(Math.abs(transcript.durationSeconds - record.duration) < 0.3);
  let end = 0;
  for (const chunk of transcript.chunks) {
    assert.equal(chunk.startSeconds, end, `${interview.reel} contiguous transcript`);
    end = chunk.endSeconds;
  }
  assert.equal(end, transcript.durationSeconds, `${interview.reel} transcribed to end`);
  const passage = transcript.segments.filter(segment => segment.endMs >= interview.start * 1000 && segment.startMs <= interview.end * 1000).map(segment => segment.text).join(' ');
  assert.ok(normalize(passage).includes(normalize(interview.quote)), `${interview.reel} quote must occur at its linked timestamp. Passage: ${passage}`);
  const base = record.outputs.video.slice(0, -4);
  assert.equal(record.captions, `${base}.vtt`);
  assert.equal(record.transcript, `${base}.txt`);
  const durable = `media/transcripts/interviews-copy-of-vertical-reel-${interview.reel.toLowerCase()}-mp4`;
  assert.equal(await readFile(record.captions, 'utf8'), await readFile(`${durable}.vtt`, 'utf8'));
  assert.equal(await readFile(record.transcript, 'utf8'), await readFile(`${durable}.txt`, 'utf8'));
  assert.ok((await readFile(record.captions, 'utf8')).startsWith('WEBVTT\n'));
  console.log(`Reel ${interview.reel}: complete portrait video, audio, transcript, captions, and quote timestamp verified`);
}
console.log(`All ${inventory.length} interviews have a unique quote and a placement throughout the site.`);
