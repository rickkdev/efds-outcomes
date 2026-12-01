import { cp, mkdir, rm } from 'node:fs/promises';
import { buildKnowledgeDumps } from './build-knowledge-dumps.mjs';
await buildKnowledgeDumps();
await rm('dist', { recursive: true, force: true });
await mkdir('dist');
for (const path of ['index.html', 'styles.css', 'app.js', 'data.js', 'interviews.js', 'participants.js', 'companies.js', 'assets']) await cp(path, `dist/${path}`, { recursive: true });
console.log('Built static site in dist/');
