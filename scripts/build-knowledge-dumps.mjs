import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { TABLES, MEDIA, PRESENTATIONS, TABLE_OVERVIEWS } from '../data.js';
import { INTERVIEWS } from '../interviews.js';

export async function buildKnowledgeDumps() {
  const catalog = JSON.parse(await readFile('assets/media/video-catalog.json', 'utf8'));
  const inventory = JSON.parse(await readFile('media/video-inventory.json', 'utf8'));
  const notes = JSON.parse(await readFile('media/table-source-notes.json', 'utf8'));
  const coverage = JSON.parse(await readFile('media/local-presentation-coverage.json', 'utf8'));
  await mkdir('assets/knowledge', { recursive: true });
  for (const table of TABLES) {
    const code = table.presentationDetail.recording;
    const source = inventory.videos.find(source => source.group === 'presentations' && source.name.includes(code));
    if (!source) throw new Error(`Missing recording inventory for ${table.slug}`);
    const recording = catalog.sources[source.id];
    const transcriptBase = `media/transcripts/presentations-copy-of-${code.toLowerCase()}-mp4`;
    const transcript = await readFile(`${transcriptBase}.txt`, 'utf8');
    const metadata = JSON.parse(await readFile(`${transcriptBase}.json`, 'utf8'));
    if (recording?.status !== 'ready' || !metadata.complete || metadata.source.id !== source.id) {
      throw new Error(`Incomplete recording or transcript for ${table.slug}`);
    }
    const presentation = PRESENTATIONS[table.slug];
    const interviews = await Promise.all(INTERVIEWS.filter(interview => interview.table === table.slug).map(async interview => {
      const source = inventory.videos.find(source => source.id === interview.id);
      if (!source) throw new Error(`Missing interview inventory for ${interview.reel}`);
      const slug = source.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const metadata = JSON.parse(await readFile(`media/transcripts/interviews-${slug}.json`, 'utf8'));
      if (!metadata.complete || metadata.source.id !== interview.id) throw new Error(`Incomplete interview transcript for ${interview.reel}`);
      return { interview, source, recording: catalog.sources[interview.id], metadata, text: await readFile(`media/transcripts/interviews-${slug}.txt`, 'utf8') };
    }));
    const content = {
      table,
      overview: TABLE_OVERVIEWS.find(overview => overview.slug === table.slug),
      presentation: presentation ? { ...presentation, media: { ...MEDIA[presentation.media], kind: 'clip', fullRecording: true, src: recording.outputs.video, poster: recording.outputs.poster, preview: recording.outputs.preview, captions: recording.captions, transcript: recording.transcript, excerpt: undefined, description: presentation.summary }, archivedHighlight: MEDIA[presentation.media].excerpt ? MEDIA[presentation.media] : undefined } : null,
      recording: { ...source, ...recording, assignment: presentation ? presentation.assignment || 'Assigned presentation' : 'Unassigned microphone test; no substantive Infrastructure presentation identified' },
      originalFileCheck: coverage.recordings.find(recording => recording.sourceId === source.id),
      transcript: { source: metadata.source, durationSeconds: metadata.durationSeconds, engine: metadata.engine, model: metadata.model, language: metadata.language, automaticTranscript: metadata.automaticTranscript, complete: metadata.complete },
      relatedInterviews: interviews.map(({ interview, source, recording, metadata }) => ({ ...interview, source, recording, durationSeconds: metadata.durationSeconds, automaticTranscript: true })),
    };
    const sections = [
      `# ${table.name}\nEthereum Forward Defense Summit · complete table knowledge dump`,
      '## How to read this material\nThe current page, original recording transcript, historical synthesis, working notes, and later follow-ups are kept separate below. Automatic transcripts and OCR can contain errors. Proposed work is not completed work. Later readbacks can supersede earlier uncertainties. Binary videos and PDFs are represented by their links and available extracted text. Local asset paths are relative to the website listed above.',
      `## Complete current page and recording metadata\n\n\`\`\`json\n${JSON.stringify(content, null, 2)}\n\`\`\``,
      `## Full timestamped recording transcript · ${code}\nAutomatic transcript, preserved without truncation. ${presentation ? '' : 'This is a microphone-test clip, not evidence of this table’s outcomes.'}\n\n${transcript.trimEnd()}`,
      ...interviews.map(({ interview, text }) => `## Full related interview transcript · reel ${interview.reel} · ${interview.topic}\nSpeaker: ${interview.speaker}\nContext: ${interview.context}\nThis is a separate interview, not a table consensus or commitment. Automatic transcript, preserved without truncation.\n\n${text.trimEnd()}`),
      ...(notes[table.slug] || []).map(note => `## Source material · ${note.title}\nSource: ${note.sourceUrl}\n${note.note ? `Context: ${note.note}\n` : ''}\n${note.text}`),
    ];
    await writeFile(`assets/knowledge/${table.slug}.txt`, sections.join('\n\n') + '\n');
  }
  console.log(`Generated ${TABLES.length} complete table knowledge dumps.`);
}
