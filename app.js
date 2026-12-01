import { TABLES, MEDIA, PRESENTATIONS, SOURCE_DOC, TABLE_OVERVIEWS, ROOM_SOURCE } from './data.js';
import { PARTICIPANTS } from './participants.js';
import { COMPANIES, COMPANY_BY_ID } from './companies.js';
import { INTERVIEWS } from './interviews.js';
const main = document.querySelector('main');
const dialog = document.querySelector('#media-dialog');
const RECORDINGS = [];
const RECORDING_GROUPS = { presentations: 'Presentations', interviews: 'Hot takes', broll: 'B-roll', keynotes: 'Keynotes' };
const escapeText = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const dots = '<span class="traffic" aria-hidden="true"><i></i><i></i><i></i></span>';
const folder = (color = 'blue', symbol = '') => `<span class="folder-icon ${color}" aria-hidden="true"><span>${symbol}</span></span>`;
const external = (item) => `<a href="${item.href}" ${item.href.startsWith('http') ? 'target="_blank" rel="noreferrer"' : ''}>${item.label}<span aria-hidden="true"> ↗</span></a>`;
const STICKERS = {
  eth: { src: 'assets/stickers/eth-chip.svg', width: 180, height: 178 },
  lock: { src: 'assets/stickers/pixel-lock.svg', width: 180, height: 162 },
  bug: { src: 'assets/stickers/bug-hunter.svg', width: 242, height: 140 },
  terminal: { src: 'assets/stickers/verify-terminal.svg', width: 246, height: 154 },
  zk: { src: 'assets/stickers/zero-knowledge.svg', width: 208, height: 208 },
  shield: { src: 'assets/stickers/defense-shield.svg', width: 192, height: 188 },
  code: { src: 'assets/stickers/public-code.svg', width: 236, height: 150 },
  home: { src: 'assets/stickers/localhost.svg', width: 208, height: 182 },
};
const STICKER_PLACEMENTS = {
  hero: ['eth'],
  film: ['code'],
  outcomes: ['shield'],
  presentations: ['terminal'],
  'presentation-bugs': ['bug'],
  room: ['home'],
  companies: ['lock'],
  library: ['terminal'],
  'interviews-opening': ['bug'],
  'interviews-next': ['zk'],
  'table-developer-tooling': ['code'],
  'table-opsec': ['lock'],
  'table-formal-verification': ['zk'],
  'table-ai-security': ['bug'],
  'table-wallet-security': ['eth'],
  'table-future-threats': ['shield'],
  'table-bug-bounties': ['bug'],
};

function stickerCluster(placement) {
  const stickers = STICKER_PLACEMENTS[placement];
  if (!stickers) return '';
  return `<div class="sticker-cluster stickers-${placement}" aria-hidden="true">${stickers.map(id => {
    const sticker = STICKERS[id];
    return `<img class="art-sticker sticker-${id}" src="${sticker.src}" width="${sticker.width}" height="${sticker.height}" alt="" loading="${placement === 'hero' ? 'eager' : 'lazy'}" decoding="async" draggable="false">`;
  }).join('')}</div>`;
}
function videoWindow(key, className = '', caption = '') {
  const media = MEDIA[key];
  return `<div class="video-file ${className}"><div class="window"><div class="titlebar">${dots}<span>${media.filename}</span><span class="window-expand" aria-hidden="true">⌗</span></div><button class="video-poster" data-media="${key}" aria-label="${media.kind === 'source' ? 'Open' : 'Play'} ${media.title}">${media.preview ? `<video class="window-preview" data-preview="${media.src || media.preview}" poster="${media.poster}" preload="none" loop playsinline aria-hidden="true"></video>` : `<img src="${media.poster}" alt="A moment from the Ethereum Forward Defense Summit" loading="${key === 'aftermovie' ? 'eager' : 'lazy'}">`}<span class="play-icon ${media.kind === 'source' ? 'source-icon' : ''}" aria-hidden="true">${media.kind === 'source' ? '▤' : '▶'}</span></button></div>${caption ? `<p class="file-caption">${caption}</p>` : ''}</div>`;
}
function presentationCard(t) {
  const presentation = PRESENTATIONS[t.slug];
  const media = MEDIA[presentation.media];
  const overview = TABLE_OVERVIEWS.find(item => item.slug === t.slug);
  return `<article class="presentation-card">${videoWindow(presentation.media, 'presentation-video')}<div class="presentation-card-copy"><span class="take-label">${t.name}</span><h3>${overview.summary}</h3><ul class="presentation-points">${overview.points.map(point => `<li>${point}</li>`).join('')}</ul><p class="presentation-next"><span>Opportunity to explore</span>${overview.next}</p>${overview.lead ? `<p class="presentation-lead">Led by ${overview.lead}</p>` : ''}${presentation.assignment ? `<p class="assignment-note">${presentation.assignment}</p>` : ''}<span class="excerpt-label">${media.excerpt ? `25-second highlight · ${media.excerpt}` : media.src ? 'Full recording' : 'Original recording · Google Drive'}</span><a class="text-link" href="#/tables/${t.slug}">Open the table folder <span aria-hidden="true">↗</span></a></div></article>`;
}
function tablePresentation(t) {
  const presentation = PRESENTATIONS[t.slug];
  if (!presentation) return '';
  const media = MEDIA[presentation.media];
  return `<section class="table-presentation" aria-label="Full presentation">${videoWindow(presentation.media, 'presentation-video')}<div class="presentation-summary"><span class="eyebrow">TABLE TAKEAWAY</span><h2>${presentation.takeaway}</h2><p>${presentation.summary}</p><span class="excerpt-label">${media.excerpt ? `Presentation highlight · 25 seconds · ${media.excerpt}` : media.src ? 'Full recording' : 'Original recording · Google Drive'}</span>${presentation.assignment ? `<p class="assignment-note">${presentation.assignment}. The recording’s table name could not be confirmed.</p>` : ''}${media.fullMediaKey ? `<button class="text-link full-recording-button" data-media="${media.fullMediaKey}">Watch the full recording</button>` : `<a class="text-link" href="${media.sourceUrl}" target="_blank" rel="noreferrer">Watch the full recording <span aria-hidden="true">↗</span></a>`}</div></section>`;
}
function presentationEvidence(t) {
  const detail = t.presentationDetail;
  if (!detail) return '';
  const copy = `<div class="knowledge-copy"><button class="button secondary" data-copy-table="${t.slug}">Copy table content for AI</button><p class="section-context">Page content, full transcripts, supporting notes, and recording links.</p><p class="copy-status" role="status" aria-live="polite"></p><textarea class="knowledge-copy-fallback" aria-label="Complete table content for AI" readonly hidden></textarea></div>`;
  if (!detail.chapters.length) return `<section id="presentation-detail">${copy}</section>`;
  const presentation = PRESENTATIONS[t.slug];
  const media = MEDIA[presentation.media];
  return `<section id="presentation-detail"><details><summary>Presentation chapters and transcript</summary><p class="section-context">${detail.recording} · Summarized from the recording. Captions and transcripts are automatic and can contain errors.</p>${detail.chapters.map(chapter => `<div class="presentation-chapter"><h3>${media.src ? `<button class="text-link" data-media="${presentation.media}" data-start="${chapter.start}"><span class="chapter-time">${Math.floor(chapter.start / 60)}:${String(chapter.start % 60).padStart(2, '0')}</span>${chapter.title}</button>` : chapter.title}</h3><p>${chapter.body}</p></div>`).join('')}<p><a class="text-link" href="#/recordings/presentations">Browse the full source recordings</a></p>${copy}</details></section>`;
}
function tableContext(t) {
  if (!t.context) return '';
  return `<section id="table-context"><span class="eyebrow">FROM THE NOTES AND FOLLOW-UP</span><h2>The discussion in more detail.</h2><p>${escapeText(t.context.intro)}</p>${t.context.sections.map(section => `<div class="context-section"><span class="eyebrow">${escapeText(section.label)}</span><h3>${escapeText(section.title)}</h3>${(section.paragraphs || []).map(paragraph => `<p>${escapeText(paragraph)}</p>`).join('')}${section.items ? `<ul class="context-items">${section.items.map(item => `<li>${escapeText(item)}</li>`).join('')}</ul>` : ''}</div>`).join('')}</section>`;
}
async function copyTableContent(button) {
  const section = button.closest('.knowledge-copy');
  const status = section.querySelector('.copy-status');
  const fallback = section.querySelector('textarea');
  const slug = button.dataset.copyTable;
  button.disabled = true;
  fallback.hidden = true;
  status.textContent = 'Preparing the complete table content…';
  const content = fetch(`assets/knowledge/${slug}.txt`).then(async response => {
    if (!response.ok) throw new Error('Knowledge dump unavailable');
    return `Website: ${location.origin}/\nTable page: ${location.origin}/#/tables/${slug}\n\n${await response.text()}`;
  });
  try {
    if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': content.then(text => new Blob([text], { type: 'text/plain' })) })]);
    } else {
      await navigator.clipboard.writeText(await content);
    }
    status.textContent = 'Copied. Paste the complete knowledge dump into your AI chat.';
  } catch {
    try {
      fallback.value = await content;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      if (document.execCommand('copy')) {
        fallback.hidden = true;
        status.textContent = 'Copied. Paste the complete knowledge dump into your AI chat.';
      } else {
        status.textContent = 'Clipboard access is unavailable. Copy the selected text below.';
      }
    } catch {
      status.textContent = 'The table content could not be loaded. Try again.';
    }
  } finally {
    button.disabled = false;
  }
}
function interviewCard(interview) {
  const key = `recording-${interview.id}`;
  const media = MEDIA[key];
  if (!media) return '';
  const table = TABLES.find(table => table.slug === interview.table);
  return `<article class="interview-card" data-interview="${interview.reel}">${videoWindow(key, 'interview-video', `reel ${interview.reel.toLowerCase()} · ${Math.floor(media.duration / 60)}:${String(Math.floor(media.duration % 60)).padStart(2, '0')}`)}<div class="interview-copy"><span class="take-label">${escapeText(interview.topic)}</span><blockquote>“${escapeText(interview.quote)}”</blockquote><p class="interview-speaker">${escapeText(interview.speaker)}</p><p class="interview-context">${escapeText(interview.context)}</p><button class="text-link quote-play" data-media="${key}" data-start="${interview.start}">Hear the quote <span aria-hidden="true">↗</span></button>${table ? `<a class="interview-table" href="#/tables/${table.slug}">${escapeText(table.name)} ↗</a>` : ''}<a class="interview-transcript" href="${media.transcript}" download>Save transcript</a></div></article>`;
}
function interviewBand(placement) {
  const entries = INTERVIEWS.filter(interview => interview.placement === placement && MEDIA[`recording-${interview.id}`]);
  if (!entries.length) return '';
  const titles = { opening: 'Small windows. Strong opinions.', policies: 'Who controls the account?', proofs: 'Start with the code.', people: 'The people behind the protocols.', next: 'Keep the conversation going.' };
  return `<section ${placement === 'opening' ? 'id="takes"' : ''} class="interview-band section-wrap interview-band-${placement}" aria-labelledby="interviews-${placement}"><div class="interview-band-heading"><div><span class="eyebrow">VOICES FROM THE ROOM</span><h2 id="interviews-${placement}">${titles[placement]}</h2></div><a class="text-link" href="#/recordings/interviews">All ${INTERVIEWS.length} interviews ↗</a></div>${stickerCluster(`interviews-${placement}`)}<div class="interview-grid ${entries.length === 2 ? 'interview-pair' : ''}">${entries.map(interviewCard).join('')}</div>${placement === 'opening' ? '<p class="archive-note">Interviews with Austin Griffith capture individual perspectives from the summit. Each clip includes automatic captions and a downloadable transcript.</p>' : ''}</section>`;
}
function tableInterviews(t) {
  const entries = INTERVIEWS.filter(interview => interview.table === t.slug && MEDIA[`recording-${interview.id}`]);
  if (!entries.length) return '';
  return `<section id="related-interviews" class="table-interviews"><span class="eyebrow">ANOTHER PERSPECTIVE</span><h2>Voices from the room.</h2><p class="section-context">Individual perspectives on this topic, in conversation with Austin Griffith.</p>${entries.map(interviewCard).join('')}</section>`;
}
function roomPerson(person) {
  const company = COMPANY_BY_ID[person.companyId];
  return `<article class="room-person" data-person-name="${escapeText(person.name)}"><div class="room-person-identity">${company ? `<span class="person-company-mark company-mark ${company.background === 'dark' ? 'company-mark-dark' : ''}"><img src="${escapeText(company.logo)}" alt="" loading="lazy" width="40" height="32"></span>` : ''}<div><h4>${escapeText(person.name)}</h4><span class="room-organization">${escapeText(person.organization)}</span></div></div>${person.role ? `<span class="contact-role">${escapeText(person.role)}</span>` : ''}${person.table ? `<span class="contact-role lead-label">Table lead</span><p class="room-table">${escapeText(person.table)}</p>` : ''}</article>`;
}
function roomSection() {
  return `<section id="room" class="room-section section-wrap" aria-labelledby="room-title"><div class="section-intro"><span class="eyebrow">THE ROOM</span><h2 id="room-title">In the room.<br><span>Behind the ideas.</span></h2><p>Protocol engineers. Security specialists.<br>The people building Ethereum’s next line of defense.</p></div>${stickerCluster('room')}
    <div class="contacts-window window"><div class="titlebar">${dots}<span>the-room.contacts</span><span class="window-expand" aria-hidden="true">⌗</span></div><div class="contacts-toolbar"><h3>Featured participants</h3><span>Table leads, then one person per organization</span></div><div class="contacts-content"><div id="featured-participants" class="participant-grid" role="region" tabindex="0" aria-label="Featured participants. Scroll to see more people.">${PARTICIPANTS.map(roomPerson).join('')}</div></div><div class="contacts-status"><span class="more-participants">+100 more</span></div></div>
    <p class="archive-note room-source">A selection from the approved guest list and the <a href="${escapeText(ROOM_SOURCE)}" target="_blank" rel="noreferrer">summit recap ↗</a>. Positions are self-reported where available.</p>
    ${interviewBand('people')}
    <section class="room-companies" aria-labelledby="room-companies-title"><div class="companies-heading"><div><span class="eyebrow">THE ORGANIZATIONS</span><h3 id="room-companies-title">Companies represented</h3></div><p>50 companies in the address book.</p></div>${stickerCluster('companies')}<div class="company-grid">${COMPANIES.map(company => `<a class="company-tile" href="${escapeText(company.website)}" target="_blank" rel="noreferrer"><span class="company-mark ${company.background === 'dark' ? 'company-mark-dark' : ''}"><img src="${escapeText(company.logo)}" alt="" loading="lazy" width="112" height="48"></span><span>${escapeText(company.name)}</span><span class="company-link-arrow" aria-hidden="true">↗</span></a>`).join('')}</div></section></section>`;
}
function home() {
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="desktop-label">conversations from the summit. ideas to take further.</div>
    <div class="ethereum-backdrop" aria-hidden="true"><img src="assets/ethereum-diamond.svg" alt=""><span>permissionless by design</span></div>
    ${videoWindow(MEDIA['recording-17btpC0V27M0ML0dnWbqjWrN3EWb9mhFM'] ? 'recording-17btpC0V27M0ML0dnWbqjWrN3EWb9mhFM' : 'take1', 'floating float-one', 'voices-from-the-room.mov')}
    ${videoWindow('presentation-ai-security', 'floating float-two', 'AI × security.mov')}
    ${videoWindow('presentation-developer-tooling', 'floating float-three', 'ideas-in-progress.mov')}
    ${videoWindow(MEDIA['recording-1zksxCtUJjxrI8V-x8hUZW23pD8oZDJRZ'] ? 'recording-1zksxCtUJjxrI8V-x8hUZW23pD8oZDJRZ' : 'take2', 'floating float-four', 'another-perspective.mov')}
    ${videoWindow(MEDIA['recording-1_6lUVVLycpSpIMt6c2G88UZcDh-zC1c6'] ? 'recording-1_6lUVVLycpSpIMt6c2G88UZcDh-zC1c6' : 'take3', 'floating float-five', 'one-more-thing.mov')}
    <a class="desktop-folder folder-one" href="#/tables/future-threats">${folder('blue', '☄')}<span>future threats</span></a>
    <a class="desktop-folder folder-two" href="#/section/tables">${folder('purple', '⟠')}<span>good ideas inside</span></a>
    <span class="scribble scribble-one" aria-hidden="true">privacy is a feature.</span><span class="scribble scribble-two" aria-hidden="true">build for everyone ↗</span>
    <div class="hero-copy"><div class="summit-name"><span class="summit-ethereum">Ethereum</span> <span class="summit-subtitle">Forward Defense Summit</span></div><h1 id="hero-title">defense starts<br>with <span>us.</span></h1><p>Defending Ethereum. Building in the open.<br>Ideas and opportunities from the summit.</p><div class="hero-actions"><a class="button primary" href="#/section/tables"><span aria-hidden="true">▦</span> explore the outcomes</a><a class="button silver" href="#/section/film"><span aria-hidden="true">▶</span> watch the film</a></div><span class="hero-footnote">Seven tables. Shared problems. A little forward thinking.</span></div>
    ${stickerCluster('hero')}
    
  </section>
  <div class="ethereum-principles" aria-label="Ethereum principles"><span>Open source. Open future.</span><img src="assets/ethereum-diamond.svg" alt=""><span>Privacy is a right.</span><img src="assets/ethereum-diamond.svg" alt=""><span>Defend the commons.</span></div>
  <section id="film" class="film-section"><div class="film-heading"><span class="eyebrow">THE AFTERMOVIE</span><p>You had to be there.<br>But this is a pretty good start.</p></div>${stickerCluster('film')}${videoWindow('aftermovie', 'main-film', 'the-work-continues.mov · sound on, world off')}<div class="film-under"><span>People who care. Problems worth solving.</span><span>EFDS / THE RECAP</span></div></section>
  ${interviewBand('opening')}
  <section id="tables" class="tables-section section-wrap"><div class="section-intro"><span class="eyebrow">THE OUTCOMES</span><h2>Big questions.<br><span>Open folders.</span></h2><p>Seven tables with outcomes from Ethereum's security discussions.<br>Open a folder for the discussion, the ideas, and where they could lead.</p></div>${stickerCluster('outcomes')}<div class="finder window"><div class="titlebar">${dots}<span>summit-outcomes</span><span class="window-expand" aria-hidden="true">⌗</span></div><div class="finder-toolbar"><span>All outcomes</span><span>${TABLES.length} folders · ideas in progress</span><span aria-hidden="true">▦ &nbsp; ☰</span></div><div class="folder-grid">${TABLES.map(t => `<a class="table-folder" href="#/tables/${t.slug}">${folder(t.color, t.symbol)}<span class="folder-name">${t.name}</span><span class="folder-subtitle">${t.short}</span></a>`).join('')}</div><div class="finder-status"><span>Good ideas are better when they're shared.</span><span>${TABLES.length} items</span></div></div><p class="archive-note">Each folder brings together the discussion, ideas from participants, and opportunities to explore further.</p></section>
  ${interviewBand('policies')}
  <section id="presentations" class="presentations-section section-wrap"><div class="section-intro"><span class="eyebrow">FROM THE TABLES</span><h2>Ideas from the room.<br><span>Press play.</span></h2><p>Seven presentations. A small window into each discussion.<br><span class="preview-hint">Hover to preview. Click to hear the whole idea.</span></p></div>${stickerCluster('presentations')}${stickerCluster('presentation-bugs')}<div class="presentation-desktop">${TABLES.filter(t => PRESENTATIONS[t.slug]).map(presentationCard).join('')}</div><p class="archive-note">${Object.values(PRESENTATIONS).filter(p => MEDIA[p.media].fullRecording).length} full presentations play here. Each table folder includes timestamped detail, transcripts, and outcomes.</p></section>
  ${interviewBand('proofs')}
  ${roomSection()}
  ${interviewBand('next')}
`;
}
function tablePage(t) {
  const index = TABLES.indexOf(t);
  const next = TABLES[(index + 1) % TABLES.length];
  const hasDiscussion = t.proposals.length > 0;
  const hasInterviews = INTERVIEWS.some(interview => interview.table === t.slug && MEDIA[`recording-${interview.id}`]);
  return `<article class="table-page"><div class="table-breadcrumb"><a href="#/section/tables">All outcomes</a><span>/</span><span>${t.name}</span></div><header class="table-hero">${folder(t.color, t.symbol)}<span class="eyebrow">${t.name}</span><h1>${t.short}</h1><p class="table-intro">${t.intro}</p><span class="status-pill ${t.color}">${t.status}</span>${stickerCluster(`table-${t.slug}`)}</header>${tablePresentation(t)}<div class="article-layout"><aside class="article-sidebar"><span class="eyebrow">IN THIS FOLDER</span><a href="#question">${hasDiscussion ? 'The question' : 'The missing material'}</a>${hasDiscussion ? '<a href="#proposals">What came out of the discussion</a>' : ''}${t.context ? '<a href="#table-context">Notes and follow-up</a>' : ''}<a href="#next-steps">${hasDiscussion ? 'Opportunities to explore' : 'Complete the record'}</a>${t.caveats.length ? '<a href="#open-questions">Questions still open</a>' : ''}${t.presentationDetail.chapters.length ? '<a href="#presentation-detail">Chapters and transcript</a>' : ''}${hasInterviews ? '<a href="#related-interviews">Related interviews</a>' : ''}<a href="#sources">Source material</a></aside><div class="article-body"><section id="question"><span class="eyebrow">${hasDiscussion ? 'THE QUESTION' : 'NOTES TO COME'}</span><h2>${t.tagline}</h2><p>${t.problem}</p></section>${hasDiscussion ? `<section id="proposals"><span class="eyebrow">IDEAS FROM THE TABLE</span><h2>What came out of the discussion.</h2><div class="proposal-list">${t.proposals.map(([title, body]) => `<div class="proposal"><span class="proposal-check" aria-hidden="true">✳</span><div><h3>${title}</h3><p>${body}</p></div></div>`).join('')}</div></section>` : ''}${tableContext(t)}<section id="next-steps" class="next-steps-box"><span class="eyebrow">${hasDiscussion ? 'OPPORTUNITIES TO EXPLORE' : 'COMPLETE THE RECORD'}</span><h2>${hasDiscussion ? 'Where this could lead.' : 'Help recover the discussion.'}</h2>${hasDiscussion ? '<p class="section-context">Possible directions building on the discussion and follow-up notes.</p>' : ''}<ul>${t.nextSteps.map(item => `<li>${item}</li>`).join('')}</ul></section>${t.caveats.length ? `<section id="open-questions"><span class="eyebrow">QUESTIONS STILL OPEN</span><h2>What needs more exploration.</h2><ul class="caveats">${t.caveats.map(item => `<li>${item}</li>`).join('')}</ul></section>` : ''}${presentationEvidence(t)}${tableInterviews(t)}<section id="sources" class="sources-box"><span class="eyebrow">THE SOURCE MATERIAL</span><p>${t.sourceNote}</p><div class="source-links">${t.sources.map(external).join('')}</div></section><a class="next-table" href="#/tables/${next.slug}"><span class="eyebrow">OPEN ANOTHER FOLDER</span><span>${folder(next.color, next.symbol)}<b>${next.name}</b></span></a></div></div></article>`;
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
function openMedia(key, start = 0) {
  const media = MEDIA[key];
  if (!media) return;
  pausePreviews();
  dialog.querySelector('video')?.pause();
  if (media.kind === 'source') {
    document.querySelector('#media-content').innerHTML = `<div class="titlebar dialog-titlebar">${dots}<span>${media.filename}</span></div><div class="dialog-body"><span class="eyebrow">ORIGINAL PRESENTATION</span><h2 id="media-title">${media.title}</h2><img class="source-recording-poster" src="${media.poster}" alt="The summit presentation recording"><p>${media.description}</p><p class="recording-availability">Open the full presentation on Google Drive.</p><a class="button primary" href="${media.sourceUrl}" target="_blank" rel="noreferrer">Open the original in Drive</a></div>`;
    if (!dialog.open) dialog.showModal();
    return;
  }
  document.querySelector('#media-content').innerHTML = `<div class="titlebar dialog-titlebar">${dots}<span>${media.filename}</span></div><div class="dialog-body"><span class="eyebrow">${media.excerpt ? `Presentation highlight · 25 seconds · ${media.excerpt}` : media.fullRecording ? 'FULL RECORDING' : 'FROM THE SUMMIT'}</span><h2 id="media-title">${media.title}</h2><video controls playsinline preload="metadata" poster="${media.poster}"><source src="${media.src}" type="video/mp4">${media.captions ? `<track kind="captions" src="${media.captions}" srclang="en" label="${media.captionLabel || 'Auto captions'}" ${media.captionsDefault ? 'default' : ''}>` : ''}</video><p>${media.description}</p>${media.sourceUrl ? `${media.fullMediaKey && !media.fullRecording ? `<button class="text-link full-recording-button" data-media="${media.fullMediaKey}">Watch the full recording</button>` : `<a class="text-link" href="${media.sourceUrl}" target="_blank" rel="noreferrer">${media.fullRecording ? 'Original recording on Drive' : 'Watch the full recording'} <span aria-hidden="true">↗</span></a>`}` : ''}<p class="video-error" role="status" hidden>This clip could not be loaded. ${media.sourceUrl ? 'You can still watch the full recording using the link above.' : 'Please try again.'}</p></div>`;
  const video = dialog.querySelector('video');
  const errorMessage = dialog.querySelector('.video-error');
  const showError = () => { errorMessage.hidden = false; };
  video.addEventListener('error', showError, { once: true });
  video.querySelector('source').addEventListener('error', showError, { once: true });
  if (Number.isFinite(start) && start > 0) video.addEventListener('loadedmetadata', () => {
    video.currentTime = Math.min(start, Math.max(0, video.duration - 0.1));
  }, { once: true });
  if (!dialog.open) dialog.showModal();
  video.play().catch(() => { /* Native controls remain available if playback is blocked. */ });
}
document.querySelector('.skip-link').addEventListener('click', event => { event.preventDefault(); main.focus(); main.scrollIntoView(); });
main.addEventListener('click', event => {
  const copyButton = event.target.closest('[data-copy-table]');
  if (copyButton) copyTableContent(copyButton);
  const button = event.target.closest('[data-media]');
  if (button) openMedia(button.dataset.media, Number(button.dataset.start || 0));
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
  return `<section class="recordings-page section-wrap"><a class="text-link" href="#/">Back to the summit</a><div class="section-intro"><span class="eyebrow">THE RECORDINGS</span><h1>The whole conversation.</h1><p>Full presentations, interviews, and moments from the summit.</p></div>${stickerCluster('library')}<nav class="recording-filters" aria-label="Recording categories">${[['all', 'All recordings'], ...Object.entries(RECORDING_GROUPS)].map(([key, label]) => `<a href="#/recordings/${key}" ${selected === key ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav><p class="recording-count">${entries.length} recording${entries.length === 1 ? '' : 's'} available</p><div class="presentation-grid">${entries.map(record => record.interview ? interviewCard(record.interview) : `<article class="presentation-card">${videoWindow(record.key, 'recording-video')}<div class="presentation-card-copy"><span class="take-label">${RECORDING_GROUPS[record.group]}</span><h3>${record.title}</h3><span class="excerpt-label">Full recording · ${Math.floor(record.duration / 60)}:${Math.floor(record.duration % 60).toString().padStart(2, '0')}</span></div></article>`).join('')}</div>${entries.length ? '' : '<p class="archive-note">No full recordings have been imported in this category yet.</p>'}</section>`;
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
      const interview = INTERVIEWS.find(interview => interview.id === id);
      const title = escapeText(interview ? `${interview.topic} · ${interview.speaker}` : record.title || record.filename || 'Summit recording');
      MEDIA[key] = { title, filename: escapeText(record.filename || path.split('/').pop()), src: path,
        poster: record.outputs.poster, preview: record.outputs.preview, kind: 'clip',
        duration: record.duration, sourceUrl: `https://drive.google.com/file/d/${id}/view`, fullRecording: true, captions: record.captions === `${base}.vtt` ? record.captions : undefined, transcript: record.transcript === `${base}.txt` ? record.transcript : undefined, description: interview ? escapeText(interview.context) : record.description || 'Full recording from the Ethereum Forward Defense Summit.' };
      RECORDINGS.push({ key, title, group: record.group, duration: record.duration, interview });
      for (const presentation of Object.values(PRESENTATIONS)) {
        const media = MEDIA[presentation.media];
        if (!media.sourceUrl?.includes(`/d/${id}/`)) continue;
        media.fullMediaKey = key;
        Object.assign(media, { kind: 'clip', fullRecording: true, src: path, poster: record.outputs.poster, preview: record.outputs.preview, captions: MEDIA[key].captions, transcript: MEDIA[key].transcript, excerpt: undefined, description: `${presentation.summary} Full presentation with automatic captions.` });
        MEDIA[key].title = media.title;
        RECORDINGS[RECORDINGS.length - 1].title = media.title;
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
