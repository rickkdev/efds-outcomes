import { TABLES, MEDIA, PRESENTATIONS, SOURCE_DOC, TABLE_OVERVIEWS, ROOM_SOURCE } from './data.js';
import { PARTICIPANTS } from './participants.js';
import { COMPANIES, COMPANY_BY_ID } from './companies.js';
const main = document.querySelector('main');
const dialog = document.querySelector('#media-dialog');
const RECORDINGS = [];
const FEATURED_PREVIEW_COUNT = 12;
const RECORDING_GROUPS = { presentations: 'Presentations', interviews: 'Hot takes', broll: 'B-roll', keynotes: 'Keynotes' };
const escapeText = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const dots = '<span class="traffic" aria-hidden="true"><i></i><i></i><i></i></span>';
const folder = (color = 'blue', symbol = '') => `<span class="folder-icon ${color}" aria-hidden="true"><span>${symbol}</span></span>`;
const external = (item) => `<a href="${item.href}" ${item.href.startsWith('http') ? 'target="_blank" rel="noreferrer"' : ''}>${item.label}<span aria-hidden="true"> ↗</span></a>`;
function videoWindow(key, className = '', caption = '') {
  const media = MEDIA[key];
  return `<div class="video-file ${className}"><div class="window"><div class="titlebar">${dots}<span>${media.filename}</span><span class="window-expand" aria-hidden="true">⌗</span></div><button class="video-poster" data-media="${key}" aria-label="${media.kind === 'source' ? 'Open' : 'Play'} ${media.title}">${media.preview ? `<video class="window-preview" data-preview="${media.src || media.preview}" poster="${media.poster}" preload="none" loop playsinline aria-hidden="true"></video>` : `<img src="${media.poster}" alt="A moment from the Ethereum Forward Defense Summit" loading="${key === 'aftermovie' ? 'eager' : 'lazy'}">`}<span class="play-icon ${media.kind === 'source' ? 'source-icon' : ''}" aria-hidden="true">${media.kind === 'source' ? '▤' : '▶'}</span></button></div>${caption ? `<p class="file-caption">${caption}</p>` : ''}</div>`;
}
function presentationCard(t) {
  const presentation = PRESENTATIONS[t.slug];
  const media = MEDIA[presentation.media];
  const overview = TABLE_OVERVIEWS.find(item => item.slug === t.slug);
  return `<article class="presentation-card">${videoWindow(presentation.media, 'presentation-video')}<div class="presentation-card-copy"><span class="take-label">${t.name}</span><h3>${overview.summary}</h3><ul class="presentation-points">${overview.points.slice(0, 2).map(point => `<li>${point}</li>`).join('')}</ul><p class="presentation-next"><span>Proposed next step</span>${overview.next}</p>${overview.lead ? `<p class="presentation-lead">Led by ${overview.lead}</p>` : ''}${presentation.assignment ? `<p class="assignment-note">${presentation.assignment}</p>` : ''}<span class="excerpt-label">${media.excerpt ? `25-second highlight · ${media.excerpt}` : media.src ? 'Full recording' : 'Original recording · Google Drive'}</span><a class="text-link" href="#/tables/${t.slug}">Open the table folder <span aria-hidden="true">↗</span></a></div></article>`;
}
function tablePresentation(t) {
  const presentation = PRESENTATIONS[t.slug];
  if (!presentation) return '';
  const media = MEDIA[presentation.media];
  return `<section class="table-presentation" aria-label="Presentation highlight">${videoWindow(presentation.media, 'presentation-video')}<div class="presentation-summary"><span class="eyebrow">TABLE TAKEAWAY</span><h2>${presentation.takeaway}</h2><p>${presentation.summary}</p><span class="excerpt-label">${media.excerpt ? `Presentation highlight · 25 seconds · ${media.excerpt}` : media.src ? 'Full recording' : 'Original recording · Google Drive'}</span>${presentation.assignment ? `<p class="assignment-note">${presentation.assignment}. The recording’s table name could not be confirmed.</p>` : ''}${media.fullMediaKey ? `<button class="text-link full-recording-button" data-media="${media.fullMediaKey}">Watch the full recording</button>` : `<a class="text-link" href="${media.sourceUrl}" target="_blank" rel="noreferrer">Watch the full recording <span aria-hidden="true">↗</span></a>`}</div></section>`;
}
function roomPerson(person, index) {
  const company = COMPANY_BY_ID[person.companyId];
  return `<article class="room-person" data-person-name="${escapeText(person.name)}"${index >= FEATURED_PREVIEW_COUNT ? ' hidden' : ''}><div class="room-person-identity">${company ? `<span class="person-company-mark company-mark ${company.background === 'dark' ? 'company-mark-dark' : ''}"><img src="${escapeText(company.logo)}" alt="" loading="lazy" width="40" height="32"></span>` : ''}<div><h4>${escapeText(person.name)}</h4><span class="room-organization">${escapeText(person.organization)}</span></div></div>${person.table ? `<span class="contact-role lead-label">Table lead</span><p class="room-table">${escapeText(person.table)}</p>` : person.role ? `<span class="contact-role">${escapeText(person.role)}</span>` : ''}</article>`;
}
function roomSection() {
  return `<section id="room" class="room-section section-wrap" aria-labelledby="room-title"><div class="section-intro"><span class="eyebrow">THE ROOM</span><h2 id="room-title">In the room.<br><span>Behind the ideas.</span></h2><p>Protocol engineers. Security specialists.<br>The people building Ethereum’s next line of defense.</p></div>
    <div class="contacts-window window"><div class="titlebar">${dots}<span>the-room.contacts</span><span class="window-expand" aria-hidden="true">⌗</span></div><div class="contacts-toolbar"><h3>Featured participants</h3><span>${PARTICIPANTS.length} people · shared purpose</span></div><div class="contacts-content"><div id="featured-participants" class="participant-grid">${PARTICIPANTS.map(roomPerson).join('')}</div></div><div class="contacts-status"><span data-participant-count aria-live="polite">${FEATURED_PREVIEW_COUNT} of ${PARTICIPANTS.length} people</span><button class="participant-toggle silver" type="button" data-participant-toggle aria-expanded="false" aria-controls="featured-participants">Show all ${PARTICIPANTS.length} people</button></div></div>
    <p class="archive-note room-source">Featured names and roles from the approved guest list and the <a href="${escapeText(ROOM_SOURCE)}" target="_blank" rel="noreferrer">summit recap ↗</a>.</p>
    <section class="room-companies" aria-labelledby="room-companies-title"><div class="companies-heading"><div><span class="eyebrow">THE ORGANIZATIONS</span><h3 id="room-companies-title">Companies represented</h3></div><p>50 companies in the address book.</p></div><div class="company-grid">${COMPANIES.map(company => `<a class="company-tile" href="${escapeText(company.website)}" target="_blank" rel="noreferrer"><span class="company-mark ${company.background === 'dark' ? 'company-mark-dark' : ''}"><img src="${escapeText(company.logo)}" alt="" loading="lazy" width="112" height="48"></span><span>${escapeText(company.name)}</span><span class="company-link-arrow" aria-hidden="true">↗</span></a>`).join('')}</div></section></section>`;
}
function home() {
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="desktop-label">a summit ends. a movement doesn't.</div>
    ${videoWindow('take1', 'floating float-one', 'voices-from-the-room.mov')}
    ${videoWindow('presentation-ai-security', 'floating float-two', 'AI × security.mov')}
    ${videoWindow('presentation-developer-tooling', 'floating float-three', 'ideas-in-progress.mov')}
    ${videoWindow('take2', 'floating float-four', 'another-perspective.mov')}
    ${videoWindow('take3', 'floating float-five', 'one-more-thing.mov')}
    <a class="desktop-folder folder-one" href="#/tables/future-threats">${folder('blue', '☄')}<span>future threats</span></a>
    <a class="desktop-folder folder-two" href="#/section/tables">${folder('purple', '⟠')}<span>good ideas inside</span></a>
    <div class="sticker eth-sticker" aria-hidden="true">⟠</div><div class="sticker star-sticker" aria-hidden="true">✳</div>
    <span class="scribble scribble-one" aria-hidden="true">what's next?</span><span class="scribble scribble-two" aria-hidden="true">keep building ☺</span>
    <div class="hero-copy"><span class="eyebrow">ETHEREUM FORWARD DEFENSE SUMMIT</span><h1 id="hero-title">defense starts<br>with <span>us.</span></h1><p>The room was full of ideas.<br>Here's what we're taking forward.</p><div class="hero-actions"><a class="button primary" href="#/section/tables"><span aria-hidden="true">▦</span> explore the outcomes</a><a class="button silver" href="#/section/film"><span aria-hidden="true">▶</span> watch the film</a></div><span class="hero-footnote">Eight tables. Shared problems. A little forward thinking.</span></div>
    
  </section>
  <section id="film" class="film-section"><div class="film-heading"><span class="eyebrow">THE AFTERMOVIE</span><p>You had to be there.<br>But this is a pretty good start.</p></div>${videoWindow('aftermovie', 'main-film', 'the-work-continues.mov · sound on, world off')}<div class="film-under"><span>People who care. Problems worth solving.</span><span>EFDS / THE RECAP</span></div></section>
  <section id="tables" class="tables-section section-wrap"><div class="section-intro"><span class="eyebrow">THE OUTCOMES</span><h2>Big questions.<br><span>Open folders.</span></h2><p>Eight tables took on Ethereum's next security challenges.<br>Open a folder. Find the ideas, the questions, and the next step.</p></div><div class="finder window"><div class="titlebar">${dots}<span>summit-outcomes</span><span class="window-expand" aria-hidden="true">⌗</span></div><div class="finder-toolbar"><span>All outcomes</span><span>8 folders · ideas in progress</span><span aria-hidden="true">▦ &nbsp; ☰</span></div><div class="folder-grid">${TABLES.map(t => `<a class="table-folder" href="#/tables/${t.slug}">${folder(t.color, t.symbol)}<span class="folder-name">${t.name}</span><span class="folder-subtitle">${t.short}</span>${t.slug === 'infrastructure' ? '<span class="folder-note">Notes to come</span>' : ''}</a>`).join('')}</div><div class="finder-status"><span>Good ideas are better when they're shared.</span><span>8 items</span></div></div><p class="archive-note">A working record, not a finished roadmap. Proposals and follow-up recommendations are marked on each page.</p></section>
  <section id="presentations" class="presentations-section section-wrap"><div class="section-intro"><span class="eyebrow">FROM THE TABLES</span><h2>Ideas from the room.<br><span>Press play.</span></h2><p>Seven presentations. A small window into each discussion.<br><span class="preview-hint">Hover to preview. Click to hear the whole idea.</span></p></div><div class="presentation-desktop">${TABLES.filter(t => PRESENTATIONS[t.slug]).map(presentationCard).join('')}</div><p class="archive-note">${Object.values(PRESENTATIONS).filter(p => MEDIA[p.media].kind !== 'source').length} highlights play here. Each table folder includes the full recording and outcomes. Infrastructure’s recording is still to be identified.</p></section>
  ${roomSection()}
  <section id="takes" class="takes-section section-wrap"><div class="section-intro"><span class="eyebrow">HOT TAKES & OPEN QUESTIONS</span><h2>Small windows.<br><span>Strong opinions.</span></h2><p>A few voices from the room, and a few ideas that stayed with us.</p></div><div class="take-row">${videoWindow('take1', 'take-video', 'voices-from-the-summit.mov')}<div class="take-copy"><span class="take-label">OFF-CHAIN SECURITY / MICHAEL × AUSTIN GRIFFITH</span><blockquote>“It’s going<br>to get worse.”</blockquote><p>The conversation turns to off-chain infrastructure, and the security work that needs more attention.</p><a class="text-link" href="#/tables/infrastructure">Open the table folder <span aria-hidden="true">↗</span></a></div></div><div class="take-row reverse">${videoWindow('take2', 'take-video portrait-take', 'another-perspective.mov')}<div class="take-copy"><span class="take-label">WALLET & TRANSACTION SECURITY / AUSTIN GRIFFITH</span><blockquote>“The number one use<br>for 7702 is<br>sweeper contracts.”</blockquote><p>A pointed take on account delegation, in a conversation about spending policies. This is the speaker’s view.</p><a class="text-link" href="#/tables/wallet-security">Explore wallet security <span aria-hidden="true">↗</span></a></div></div><div class="take-row">${videoWindow('take3', 'take-video', 'one-more-thing.mov')}<div class="take-copy"><span class="take-label">OPERATIONAL SECURITY / SUMMIT INTERVIEW</span><blockquote>“Let’s sort out<br>our OpSec.”</blockquote><p>Behind the contracts are people, processes, and everyday decisions. Operational security belongs in the conversation.</p><a class="text-link" href="#/tables/opsec">Read the table outcomes <span aria-hidden="true">↗</span></a></div></div><p class="archive-note">Quotes are excerpts from the adjacent summit interviews. The table pages collect the separate roundtable outcomes.</p></section>
  <section class="next-section section-wrap"><div class="note-window window"><div class="titlebar">${dots}<span>what-happens-next.txt</span><span aria-hidden="true">⌗</span></div><div class="next-content"><span class="eyebrow">THE WORK CONTINUES</span><h2>Close the laptop.<br><span>Open a conversation.</span></h2><p>The next chapter is a small set of measurable pilots.<br>Start with something useful. Find people to test it with.</p><div class="next-links"><a href="#/tables/bug-bounties"><span class="next-file" aria-hidden="true">▤</span><span><b>A better triage workflow</b><small>Proposed first product pilot</small></span></a><a href="#/tables/formal-verification"><span class="next-file" aria-hidden="true">▤</span><span><b>Specifications worth reusing</b><small>Proposed public-good priority</small></span></a></div><p class="next-caveat">These are recommended directions from the synthesis, not commitments from the tables.</p><a class="button primary" href="${SOURCE_DOC}" target="_blank" rel="noreferrer">read the full synthesis</a></div></div><span class="closing-doodle" aria-hidden="true">⟠ + ☺</span></section>`;
}
function tablePage(t) {
  const index = TABLES.indexOf(t);
  const next = TABLES[(index + 1) % TABLES.length];
  return `<article class="table-page"><div class="table-breadcrumb"><a href="#/section/tables">All outcomes</a><span>/</span><span>${t.name}</span></div><header class="table-hero">${folder(t.color, t.symbol)}<span class="eyebrow">${t.name}</span><h1>${t.short}</h1><p class="table-intro">${t.intro}</p><span class="status-pill ${t.color}">${t.status}</span></header>${tablePresentation(t)}<div class="article-layout"><aside class="article-sidebar"><span class="eyebrow">IN THIS FOLDER</span><a href="#question">The question</a><a href="#proposals">What the table proposed</a><a href="#next-steps">Suggested next steps</a><a href="#open-questions">Open questions</a><a href="#sources">The source material</a><span class="sidebar-note">Ideas in progress.<br>Build on them.</span></aside><div class="article-body"><section id="question"><span class="eyebrow">THE QUESTION</span><h2>${t.tagline}</h2><p>${t.problem}</p></section><section id="proposals"><span class="eyebrow">PRESENTED IDEAS</span><h2>What the table proposed.</h2><div class="proposal-list">${t.proposals.map(([title, body]) => `<div class="proposal"><span class="proposal-check" aria-hidden="true">✳</span><div><h3>${title}</h3><p>${body}</p></div></div>`).join('')}</div></section><section id="next-steps" class="next-steps-box"><span class="eyebrow">CONTINUATION RECOMMENDATIONS</span><h2>A useful next step.</h2><p class="section-context">Suggested follow-up from the synthesis. These are proposals, not commitments or completed work.</p><ol>${t.nextSteps.map(item => `<li>${item}</li>`).join('')}</ol></section><section id="open-questions"><span class="eyebrow">KEEP THE QUESTIONS OPEN</span><h2>What still needs care.</h2><ul class="caveats">${t.caveats.map(item => `<li>${item}</li>`).join('')}</ul></section><section id="sources" class="sources-box"><span class="eyebrow">THE SOURCE MATERIAL</span><p>${t.sourceNote}</p><div class="source-links">${t.sources.map(external).join('')}</div></section><a class="next-table" href="#/tables/${next.slug}"><span class="eyebrow">OPEN ANOTHER FOLDER</span><span>${folder(next.color, next.symbol)}<b>${next.name}</b></span></a></div></div></article>`;
}
function pausePreviews() {
  main.querySelectorAll('.window-preview').forEach(video => {
    video.pause();
    video.closest('.video-file').classList.remove('is-previewing');
  });
}
function startPreview(file) {
  const video = file?.querySelector('.window-preview');
  if (!video || dialog.open || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  pausePreviews();
  file.classList.add('is-previewing');
  video.muted = false;
  if (!video.getAttribute('src')) video.src = video.dataset.preview;
  video.play().then(() => {
    if (!file.classList.contains('is-previewing')) video.pause();
  }).catch(() => file.classList.remove('is-previewing'));
}
function endPreview(file) {
  if (!file || file.matches(':hover, :focus-within')) return;
  file.querySelector('.window-preview')?.pause();
  file.classList.remove('is-previewing');
}
main.addEventListener('pointerover', event => {
  if (event.pointerType === 'touch') return;
  const file = event.target.closest('.video-file');
  if (file && !file.contains(event.relatedTarget)) startPreview(file);
});
main.addEventListener('pointerout', event => {
  const file = event.target.closest('.video-file');
  if (file && !file.contains(event.relatedTarget)) endPreview(file);
});
main.addEventListener('focusin', event => startPreview(event.target.closest('.video-file')));
main.addEventListener('focusout', event => {
  const file = event.target.closest('.video-file');
  queueMicrotask(() => endPreview(file));
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pausePreviews(); });
function openMedia(key) {
  const media = MEDIA[key];
  if (!media) return;
  pausePreviews();
  dialog.querySelector('video')?.pause();
  if (media.kind === 'source') {
    document.querySelector('#media-content').innerHTML = `<div class="titlebar dialog-titlebar">${dots}<span>${media.filename}</span></div><div class="dialog-body"><span class="eyebrow">ORIGINAL PRESENTATION</span><h2 id="media-title">${media.title}</h2><img class="source-recording-poster" src="${media.poster}" alt="The summit presentation recording"><p>${media.description}</p><p class="recording-availability">Open the full presentation on Google Drive.</p><a class="button primary" href="${media.sourceUrl}" target="_blank" rel="noreferrer">Open the original in Drive</a></div>`;
    if (!dialog.open) dialog.showModal();
    return;
  }
  document.querySelector('#media-content').innerHTML = `<div class="titlebar dialog-titlebar">${dots}<span>${media.filename}</span></div><div class="dialog-body"><span class="eyebrow">${media.excerpt ? `Presentation highlight · 25 seconds · ${media.excerpt}` : 'FROM THE SUMMIT'}</span><h2 id="media-title">${media.title}</h2><video controls playsinline preload="metadata" poster="${media.poster}"><source src="${media.src}" type="video/mp4">${media.captions ? `<track kind="captions" src="${media.captions}" srclang="en" label="${media.captionLabel || 'Auto captions'}" ${media.captionsDefault ? 'default' : ''}>` : ''}</video><p>${media.description}</p>${media.sourceUrl ? `${media.fullMediaKey ? `<button class="text-link full-recording-button" data-media="${media.fullMediaKey}">Watch the full recording</button>` : `<a class="text-link" href="${media.sourceUrl}" target="_blank" rel="noreferrer">Watch the full recording <span aria-hidden="true">↗</span></a>`}` : ''}<p class="video-error" role="status" hidden>This clip could not be loaded. ${media.sourceUrl ? 'You can still watch the full recording using the link above.' : 'Please try again.'}</p></div>`;
  const video = dialog.querySelector('video');
  const errorMessage = dialog.querySelector('.video-error');
  const showError = () => { errorMessage.hidden = false; };
  video.addEventListener('error', showError, { once: true });
  video.querySelector('source').addEventListener('error', showError, { once: true });
  if (!dialog.open) dialog.showModal();
  video.play().catch(() => { /* Native controls remain available if playback is blocked. */ });
}
document.querySelector('.skip-link').addEventListener('click', event => { event.preventDefault(); main.focus(); main.scrollIntoView(); });
main.addEventListener('click', event => {
  const toggle = event.target.closest('[data-participant-toggle]');
  if (toggle) {
    const expanded = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(expanded));
    main.querySelectorAll('#featured-participants .room-person').forEach((person, index) => {
      person.hidden = !expanded && index >= FEATURED_PREVIEW_COUNT;
    });
    toggle.textContent = expanded ? 'Show fewer people' : `Show all ${PARTICIPANTS.length} people`;
    main.querySelector('[data-participant-count]').textContent = `${expanded ? PARTICIPANTS.length : FEATURED_PREVIEW_COUNT} of ${PARTICIPANTS.length} people`;
    if (!expanded) toggle.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
  const button = event.target.closest('[data-media]');
  if (button) openMedia(button.dataset.media);
  const anchor = event.target.closest('.article-sidebar a');
  if (anchor) { event.preventDefault(); document.querySelector(anchor.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' }); }
});
dialog.addEventListener('click', event => {
  const button = event.target.closest('[data-media]');
  if (button) openMedia(button.dataset.media);
});
dialog.addEventListener('close', () => {
  const video = dialog.querySelector('video');
  if (video) { video.pause(); video.removeAttribute('src'); video.querySelector('source')?.remove(); video.load(); }
});
dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
function recordingsPage(group) {
  const selected = RECORDING_GROUPS[group] ? group : 'all';
  const entries = RECORDINGS.filter(record => selected === 'all' || record.group === selected);
  return `<section class="recordings-page section-wrap"><a class="text-link" href="#/">Back to the summit</a><div class="section-intro"><span class="eyebrow">THE RECORDINGS</span><h1>The whole conversation.</h1><p>Full presentations, interviews, and moments from the summit.</p></div><nav class="recording-filters" aria-label="Recording categories">${[['all', 'All recordings'], ...Object.entries(RECORDING_GROUPS)].map(([key, label]) => `<a href="#/recordings/${key}" ${selected === key ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav><p class="recording-count">${entries.length} recording${entries.length === 1 ? '' : 's'} available</p><div class="presentation-grid">${entries.map(record => `<article class="presentation-card">${videoWindow(record.key, 'recording-video')}<div class="presentation-card-copy"><span class="take-label">${RECORDING_GROUPS[record.group]}</span><h3>${record.title}</h3><span class="excerpt-label">Full recording · ${Math.floor(record.duration / 60)}:${Math.floor(record.duration % 60).toString().padStart(2, '0')}</span></div></article>`).join('')}</div>${entries.length ? '' : '<p class="archive-note">No full recordings have been imported in this category yet.</p>'}</section>`;
}
function route() {
  pausePreviews();
  if (dialog.open) dialog.close();
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const table = parts[0] === 'tables' ? TABLES.find(t => t.slug === parts[1]) : null;
  const isLibrary = parts[0] === 'recordings';
  main.innerHTML = isLibrary ? recordingsPage(parts[1]) : table ? tablePage(table) : home();
  document.title = isLibrary ? 'Full recordings · EFDS outcomes' : table ? `${table.name} · EFDS outcomes` : 'EFDS · The work continues';
  document.body.classList.toggle('reading-page', Boolean(table));
  if (parts[0] === 'section') requestAnimationFrame(() => document.getElementById(parts[1])?.scrollIntoView());
  else window.scrollTo(0, 0);
}
async function loadImportedPresentations() {
  try {
    const response = await fetch('assets/media/import-report.json');
    if (!response.ok) return;
    const report = await response.json();
    if (report.version !== 1 || !report.sources || typeof report.sources !== 'object') return;
    for (const [slug, presentation] of Object.entries(PRESENTATIONS)) {
      const record = report.sources[slug];
      const base = `assets/media/presentation-${slug}`;
      if (record?.status !== 'ready' || record.outputs?.video !== `${base}.mp4` || record.outputs?.poster !== `${base}-poster.jpg` || record.outputs?.preview !== `${base}-preview.mp4`) continue;
      if (!Number.isFinite(record.start) || !Number.isFinite(record.duration) || record.start < 0 || record.duration <= 0) continue;
      const timestamp = seconds => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
      Object.assign(MEDIA[presentation.media], {
        kind: 'clip', src: record.outputs.video, poster: record.outputs.poster,
        preview: record.outputs.preview,
        excerpt: `${timestamp(record.start)}–${timestamp(record.start + record.duration)}`,
      });
    }
  } catch {
    // The existing archive remains available if an import report cannot be read.
  }
}
async function loadFullRecordings() {
  try {
    const response = await fetch('assets/media/video-catalog.json');
    if (!response.ok) return;
    const catalog = await response.json();
    if (catalog.version !== 1 || !catalog.sources || typeof catalog.sources !== 'object') return;
    for (const [id, record] of Object.entries(catalog.sources)) {
      if (!/^[A-Za-z0-9_-]+$/.test(id) || record?.source_id !== id || record.status !== 'ready' || !RECORDING_GROUPS[record.group]) continue;
      if (!Number.isFinite(record.duration) || record.duration <= 0) continue;
      const path = record.outputs?.video;
      if (typeof path !== 'string' || !/^assets\/media\/full\/(presentations|interviews|broll|keynotes)\/[A-Za-z0-9_-]+\.mp4$/.test(path) || !path.startsWith(`assets/media/full/${record.group}/`)) continue;
      const base = path.slice(0, -4);
      if (record.outputs.poster !== `${base}-poster.jpg` || record.outputs.preview !== `${base}-preview.mp4`) continue;
      const key = `recording-${id}`;
      const title = escapeText(record.title || record.filename || 'Summit recording');
      MEDIA[key] = { title, filename: escapeText(record.filename || path.split('/').pop()), src: path,
        poster: record.outputs.poster, preview: record.outputs.preview, kind: 'clip',
        sourceUrl: `https://drive.google.com/file/d/${id}/view`, description: 'Full recording from the Ethereum Forward Defense Summit.' };
      RECORDINGS.push({ key, title, group: record.group, duration: record.duration });
      for (const presentation of Object.values(PRESENTATIONS)) {
        const media = MEDIA[presentation.media];
        if (!media.sourceUrl?.includes(`/d/${id}/`)) continue;
        media.fullMediaKey = key;
        if (media.kind === 'source') Object.assign(media, { kind: 'clip', src: path, poster: record.outputs.poster, preview: record.outputs.preview });
      }
    }
    if (RECORDINGS.length) document.querySelector('#recordings-nav').hidden = false;
  } catch {
    // Existing highlights remain playable while the full-recording catalog is unavailable.
  }
}
await loadImportedPresentations();
await loadFullRecordings();
window.addEventListener('hashchange', route);
route();
