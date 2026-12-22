import { stripLocation } from '/strip.js';

const D = JSON.parse(document.getElementById('data').textContent || '{"posts":[]}');
const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
let me = store.get('me'); if (!me) store.set('me', me = crypto.randomUUID());
const picked = store.get('picked', {});
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const svg = (d, c = '') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ic = {
  share: svg('<path d="M12 15V4M8 7.6 12 3.8l4 3.8M5 12.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5.5"/>'), tick: svg('<path d="m5.5 12.5 4.2 4.2 8.8-9.2"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'), link: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>'),
  photo: svg('<rect x="3.500" y="5" width="17" height="14" rx="3.500"/><circle cx="9" cy="10" r="1.500"/><path d="m5 17.500 4.500-4 3 2.500 3-3 4 3.500"/>'),
  play: svg('<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>'), up: svg('<path d="m6 14.500 6-6 6 6"/>'), down: svg('<path d="m6 9.500 6 6 6-6"/>'), x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  talk: svg('<path d="M12 4.500c-4.700 0-8.500 3.100-8.500 7 0 2.200 1.200 4.200 3.200 5.500L6 20l3.700-1.700c.7.1 1.500.2 2.300.2 4.700 0 8.500-3.100 8.500-7s-3.800-7-8.500-7Z"/>'),
  mute: svg('<path d="M4.500 9.500v5h3l4.500 4v-13l-4.500 4zM16 9.500l5 5M21 9.500l-5 5"/>'), loud: svg('<path d="M4.500 9.500v5h3l4.500 4v-13l-4.500 4zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'),
  days: svg('<rect x="4" y="5.500" width="16" height="14.500" rx="3.500"/><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4"/>'), list: svg('<rect x="4" y="4.500" width="16" height="6" rx="2"/><rect x="4" y="13.500" width="16" height="6" rx="2"/>'), one: svg('<rect x="6.500" y="3.500" width="11" height="17" rx="3"/>'),
  moon: svg('<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10Z"/>'),
};
const FACES = [
  ['made my day', '<path class="eyes" d="M9 9v1.600M15 9v1.600"/><path class="mouth" d="M8 14.200q4 3.800 8 0"/>'],
  ['made me laugh', '<path class="eyes" d="m7.800 8.300 2.200 1.300-2.200 1.300M16.200 8.300 14 9.600l2.200 1.300"/><path class="mouth full" d="M7.800 13.300h8.400a4.200 4.200 0 0 1-8.400 0Z"/>'],
  ['happy tears', '<path class="eyes" d="M7.700 10.200q1.200-1.500 2.400 0M13.900 10.200q1.200-1.500 2.400 0"/><path class="mouth" d="M8.500 14.600q3.500 3 7 0"/><path class="tear" d="M6.300 12.200c1 1.500 1.300 2.100 1.300 2.700a1.300 1.300 0 0 1-2.600 0c0-.6.300-1.200 1.300-2.700ZM17.700 12.200c1 1.500 1.300 2.100 1.300 2.700a1.300 1.300 0 0 1-2.600 0c0-.6.300-1.200 1.300-2.700Z"/>'],
  ['faith restored', '<path class="heart" d="M9 11.700C7.300 10.500 6.700 9.800 6.700 8.900c0-1.400 1.700-1.700 2.300-.5.600-1.200 2.300-.9 2.300.5 0 .9-.6 1.600-2.300 2.800ZM15 11.700c-1.700-1.200-2.300-1.900-2.300-2.800 0-1.400 1.700-1.700 2.300-.5.600-1.200 2.300-.9 2.300.5 0 .9-.6 1.600-2.300 2.800Z"/><path class="mouth" d="M8 14.600q4 3.600 8 0"/>'],
];
const face = i => svg('<circle cx="12" cy="12" r="9.200"/>' + FACES[i][1], 'face f' + i);
const api = async (path, body, opt) => {
  const r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : opt).catch(() => null);
  const d = await r?.json().catch(() => null);
  if (!r?.ok) throw new Error(d?.error ?? 'No connection. Try again.');
  return d;
};
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const longDay = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(d + 'T00:00Z').toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
const TINTS = ['#ffd84d', '#8fd8ff', '#ffb3c7', '#b8e986', '#d3c1ff', '#ffbe85'];
const num = s => [...s].reduce((h, c) => h * 31 + c.charCodeAt(0) >>> 0, 7);

// ---- posts
const who = p => {
  if (p.visitor) return `<span class="av anon">${face(0)}</span><b>${esc(p.place ? 'Someone in ' + p.place : 'Someone')}</b>${p.url ? `<a class="via" href="${esc(p.url)}" target="_blank" rel="noopener nofollow">${esc(p.source || 'link')}</a>` : ''}`;
  return `<span class="av">${esc(p.source[0])}<img src="/av/${slug(p.source)}.jpg" alt=""></span><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.source)}</a>`;
};
const media = p => {
  if (p.embed) {
    const [t, v] = p.embed.split(':');
    return `<div class="media vid ${t}" data-t="${t}" data-v="${esc(v)}">${p.image ? `<img src="${esc(p.image)}" alt="">` : ''}<button class="play" aria-label="Play video">${ic.play}</button></div>`;
  }
  if (p.kind === 'clip') return `<div class="media clip"><video src="${esc(p.image)}" muted loop playsinline preload="metadata"></video></div>`;
  if (p.image) return p.url ? `<a class="media pic" href="${esc(p.url)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${esc(p.image)}" alt="" loading="lazy"></a>` : `<div class="media pic"><img src="${esc(p.image)}" alt="" loading="lazy"></div>`;
  return '';
};
const reactInner = p => {
  const mine = picked[p.id], top = p.faces.slice(0, 2).map(f => f[0]);
  const show = mine != null ? [mine, ...top.filter(f => f !== mine)].slice(0, 2) : top.length ? top : [0];
  return `<span class="stack">${show.map(face).join('')}</span><span class="lbl">${FACES[mine ?? 0][0]}</span>${p.n ? `<em>${p.n.toLocaleString('en-GB')}</em>` : ''}`;
};
const acts = p => `<div class="acts"><div class="cluster" data-id="${p.id}"><button class="react" aria-pressed="${picked[p.id] != null}">${reactInner(p)}</button><div class="faces" role="group" aria-label="Reactions" inert>${FACES.map((f, i) => `<button data-f="${i}" aria-label="${f[0]}">${face(i)}</button>`).join('')}<span class="hint" aria-hidden="true"></span></div></div>
  <button class="ghost talk" aria-label="Replies">${ic.talk}${p.replies ? `<em>${p.replies}</em>` : ''}</button>${p.embed?.startsWith('y') || p.kind === 'clip' ? `<button class="ghost sound" aria-label="Turn sound on">${ic.mute}</button>` : ''}<button class="ghost share" aria-label="Share">${ic.share}</button></div>`;
const HUES = [195, 28, 222, 342, 150, 265, 12, 205, 115, 320];
const article = (p, i) => {
  const m = media(p), note = !m;
  return `<article class="post ${note ? 'note' + (p.text.length > 140 ? ' long' : '') : 'has'}" data-id="${p.id}" style="--c:${TINTS[num(p.id) % TINTS.length]};--h:${HUES[i % HUES.length]}">
  <div class="who">${who(p)}${p.country && !D.from ? `<a class="chip" href="/from/${encodeURIComponent(p.country)}">${esc(p.country)}</a>` : ''}</div>
  <div class="say">${p.question ? `<span class="q">${esc(p.question)}</span>` : ''}${p.text ? `<p>${esc(p.text)}</p>` : ''}</div>${m}${acts(p)}
  ${p.reply ? `<button class="peek talk">${esc(p.reply)}</button>` : ''}</article>`;
};
const sendForm = (q = null) => `<form class="send" novalidate data-q="${q ? q.n : ''}"><h2>${q ? esc(q.text) : 'Seen something good?'}</h2>
  <textarea rows="${q ? 3 : 4}" maxlength="280" aria-label="${q ? esc(q.text) : 'What happened'}" placeholder="${q ? 'Your answer' : 'The bus driver waited for me this morning…'}"></textarea>
  <div class="linkbox" hidden><input class="url" inputmode="url" aria-label="Link" placeholder="Paste a link to a story or a post"></div>
  <div class="got" hidden></div>
  <input class="place" maxlength="60" aria-label="Where" placeholder="Where? A town is plenty" autocomplete="off">
  <div class="row"><label class="ghost pick" title="Photo or video">${ic.photo}<span>photo or video</span><input type="file" accept="image/*,video/mp4,video/quicktime,video/webm"></label><button type="button" class="ghost addlink">${ic.link}<span>link</span></button><button class="main">Post it</button></div>
  <p class="msg" role="status">No name needed. We read each one before it goes up.</p></form>`;
const top = [...D.posts].filter(p => p.n).sort((a, b) => b.n - a.n)[0];
const yesterday = new Date(Date.parse(D.day ?? Date.now()) - 864e5).toISOString().slice(0, 10);
const small = p => `<a class="best" href="/p/${p.id}">${p.image && p.kind !== 'clip' ? `<img src="${esc(p.image)}" alt="">` : `<span class="av anon">${face(0)}</span>`}<span><b>${D.day === D.today ? 'Today’s' : 'The day’s'} favourite</b>${esc(p.text)}</span></a>`;
const isToday = D.day === D.today && !D.from;
const fin = `<article class="post fin"><div class="end">${face(0)}<h2>${D.from ? `That’s all from ${esc(D.from)} so far.` : isToday ? 'That’s today’s good news.' : `That was ${longDay(D.day)}.`}</h2>
  <p>${D.from ? '' : (D.people ? `${D.people.toLocaleString('en-GB')} ${D.people === 1 ? 'person' : 'people'} smiled${isToday ? ' today' : ''}. ` : '') + (isToday ? 'More tomorrow.' : '')}</p>
  ${top && !D.from ? small(top) : ''}<div class="row"><button class="main opensend">Add something good</button>${isToday ? `<a class="ghost" href="/d/${yesterday}">See yesterday</a>` : '<a class="ghost" href="/">See today</a>'}</div>${foot()}</div></article>`;
function foot() { return `<div class="foot"><button class="theme">${ic.moon}<span></span></button><a href="https://poidh.xyz/base/bounty/1627" target="_blank" rel="noopener">poidh bounty</a></div>`; }

// ---- page
const where = D.from ? D.from : D.day !== D.today ? longDay(D.day, { day: 'numeric', month: 'long' }) : null;
$('.top').innerHTML = `<div><a class="brand" href="/" aria-label="goodtoday, today’s feed">${face(0)}<span>goodtoday</span></a>${where ? `<a class="chip where" href="/" aria-label="${esc(where)}, back to today"><span>${esc(where)}</span>${ic.x}</a>` : ''}<span class="gap"></span><span class="left"></span>
  <div class="switch" role="group" aria-label="View"><button data-view="list" aria-label="List">${ic.list}</button><button data-view="one" aria-label="One at a time">${ic.one}</button></div>
  <button class="ghost opendays" aria-label="Past days">${ic.days}</button><button class="main opensend">Post</button></div>`;
const cards = D.posts.map(article);
if (D.question) cards.splice(Math.min(3, cards.length), 0, `<article class="post ask">${sendForm(D.question)}</article>`);
$('main').innerHTML = cards.join('') + fin;
$('aside').innerHTML = sendForm() + foot();
document.body.insertAdjacentHTML('beforeend', `<div class="nav"><button class="ghost prev" aria-label="Previous">${ic.up}</button><b></b><button class="ghost next" aria-label="Next">${ic.down}</button></div>
  <dialog class="sheet"><button class="ghost close" aria-label="Close">${ic.x}</button><div class="in"></div></dialog>`);
document.addEventListener('error', e => { if (e.target.matches?.('.av img')) e.target.remove(); else if (e.target.matches?.('.pic img')) e.target.closest('.media').remove(); }, true);
const byId = id => D.posts.find(p => p.id === id);
const posts = () => $$('.post');
const sheet = $('.sheet');
const openSheet = (html, cls = '') => { $('.in').innerHTML = html; sheet.className = 'sheet ' + cls; sheet.showModal(); settle(); };
sheet.addEventListener('close', () => settle());

// ---- video: loaded one ahead so it starts quickly, only the one in view plays
let sound = false; const players = new Map();
const say = (f, func, args = []) => f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args, id: 1, channel: 'widget' }), 'https://www.youtube.com');
const SRC = { yt: v => `https://www.youtube.com/embed/${v}?enablejsapi=1&mute=1&playsinline=1&loop=1&playlist=${v}&rel=0&origin=${encodeURIComponent(location.origin)}`, tt: v => `https://www.tiktok.com/player/v1/${v}?autoplay=1&muted=1&loop=1&rel=0`, ig: v => `https://www.instagram.com/p/${v}/embed` };
SRC.yw = SRC.yt;
function mount(box) {
  if (players.has(box)) return players.get(box);
  const f = document.createElement('iframe');
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = 'Video';
  f.src = SRC[box.dataset.t](box.dataset.v);
  const s = { f, ready: false, want: false, state: -1 };
  if (box.dataset.t[0] === 'y') f.onload = () => { s.hello = setInterval(() => f.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube.com'), 250); };
  players.set(box, s); box.append(f); return s;
}
function unmount(box) { const s = players.get(box); if (!s) return; clearInterval(s.hello); s.f.remove(); players.delete(box); box.classList.remove('on'); }
function drive(s) {
  if (!s.ready) return;
  if (!s.want) return say(s.f, 'pauseVideo');
  say(s.f, sound ? 'unMute' : 'mute'); say(s.f, 'playVideo');
  // Some phones refuse to start with sound; fall back to silent rather than a frozen picture.
  if (sound) { clearTimeout(s.check); s.check = setTimeout(() => { if (s.want && sound && s.state !== 1 && s.state !== 3) { setSound(false); } }, 2500); }
}
addEventListener('message', e => {
  if (e.origin !== 'https://www.youtube.com') return;
  let d; try { d = JSON.parse(e.data); } catch { return; }
  for (const [box, s] of players) if (s.f.contentWindow === e.source) {
    const st = d.info?.playerState; if (typeof st === 'number') { s.state = st; if (st === 1) box.classList.add('on'); }
    if (!s.ready && (d.event === 'onReady' || d.event === 'initialDelivery' || d.event === 'infoDelivery')) { s.ready = true; clearInterval(s.hello); drive(s); }
  }
});
const near = new Map();
function settle() {
  let best = null, most = 0.55;
  if (!sheet.open && !document.hidden) for (const [b, r] of near) if (r > most && (b.dataset.t?.[0] === 'y' || b.matches('.clip'))) { most = r; best = b; }
  for (const [b, s] of players) if (b.dataset.t[0] === 'y') { const w = b === best; if (w !== s.want) { s.want = w; drive(s); } } else if ((near.get(b) ?? 0) < 0.2) unmount(b);
  if (best?.dataset.t && !players.get(best)?.want) { const s = mount(best); s.want = true; drive(s); }
  $$('.clip video').forEach(v => { if (v.parentNode === best) { v.muted = !sound; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); } else v.pause(); });
}
const seen = new IntersectionObserver(es => { for (const e of es) near.set(e.target, e.intersectionRatio); settle(); }, { threshold: [0, .2, .4, .55, .7, .9] });
const ahead = new IntersectionObserver(es => { for (const e of es) if (e.target.dataset.t[0] === 'y') e.isIntersecting ? mount(e.target) : unmount(e.target); }, { rootMargin: '10% 0px 90% 0px' });
$$('.vid, .clip').forEach(b => { seen.observe(b); if (b.matches('.vid')) ahead.observe(b); });
document.addEventListener('visibilitychange', settle);
function setSound(on) {
  sound = on; $$('.sound').forEach(b => { b.innerHTML = on ? ic.loud : ic.mute; b.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); });
  for (const s of players.values()) if (s.want) drive(s);
  $$('.clip video').forEach(v => { if (!v.paused) v.muted = !on; });
}

// ---- views
let cur = 0;
const NOTE = p => p?.matches('.note, .ask');
function mark() {
  const ps = posts(), mid = innerHeight * .5;
  let i = ps.findIndex(p => { const r = p.getBoundingClientRect(); return r.bottom > mid; }); if (i < 0) i = ps.length - 1;
  cur = i; const p = ps[i], total = ps.length - 1, one = root.dataset.view === 'one';
  root.classList.toggle('bright', one && NOTE(p)); root.classList.toggle('plain', one && p.matches('.fin'));
  document.body.style.setProperty('--now', NOTE(p) ? p.style.getPropertyValue('--c') || '#ffd84d' : p.matches('.fin') ? 'var(--bg)' : `hsl(${p.style.getPropertyValue('--h')} var(--wash))`);
  $('.nav b').textContent = i < total ? `${i + 1} of ${total}` : 'done';
  const left = total - i; $('.left').textContent = !isToday || one ? '' : left ? `${left} left today` : 'all caught up';
}
function setView(v) {
  const p = posts()[cur]; root.dataset.view = v;
  $$('.switch button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
  p.scrollIntoView({ behavior: 'instant', block: 'start' }); mark();
}
const go = d => posts()[Math.max(0, Math.min(posts().length - 1, cur + d))].scrollIntoView({ behavior: 'smooth', block: 'start' });
let tick; addEventListener('scroll', () => { tick ??= requestAnimationFrame(() => { tick = null; mark(); }); }, { passive: true }); addEventListener('resize', mark);
addEventListener('keydown', e => {
  if (e.target.matches('input, textarea') || sheet.open || e.metaKey || e.ctrlKey || e.altKey) return;
  const d = { j: 1, k: -1, ...(root.dataset.view === 'one' ? { ArrowDown: 1, ArrowUp: -1 } : {}) }[e.key];
  if (d) { e.preventDefault(); go(d); }
});
const themeLabel = () => $$('.theme span').forEach(s => { s.textContent = root.dataset.theme === 'dark' ? 'Light' : 'Dark'; });

// ---- reactions
async function react(id, f) {
  const p = byId(id), before = [picked[id], p.n, p.faces], next = picked[id] === f ? null : f;
  const count = new Map(p.faces); if (picked[id] != null) count.set(picked[id], (count.get(picked[id]) ?? 1) - 1); if (next != null) count.set(next, (count.get(next) ?? 0) + 1);
  p.faces = [...count].filter(c => c[1] > 0).sort((a, b) => b[1] - a[1]); p.n = p.faces.reduce((s, c) => s + c[1], 0);
  if (next == null) delete picked[id]; else picked[id] = next;
  paint(p, next != null); store.set('picked', picked);
  try { const r = await api('react', { post: id, face: next, me }); if ((picked[id] ?? null) === next) { p.n = r.n; p.faces = r.faces; paint(p); } }
  catch { [picked[id], p.n, p.faces] = before; if (picked[id] == null) delete picked[id]; store.set('picked', picked); paint(p); }
}
function paint(p, pop) { const b = $(`.cluster[data-id="${p.id}"] .react`); b.setAttribute('aria-pressed', picked[p.id] != null); b.innerHTML = reactInner(p); if (pop) b.classList.add('pop'), setTimeout(() => b.classList.remove('pop'), 500); }
let timer, held = false;
const openFaces = (c, on) => { if (on) $$('.cluster.open').forEach(o => o !== c && openFaces(o, false)); c.classList.toggle('open', on); c.parentNode.classList.toggle('picking', on); $('.faces', c).inert = !on; $('.hint', c).textContent = on ? 'pick one' : ''; };
$$('.cluster').forEach(c => {
  c.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(() => openFaces(c, true), 260); });
  c.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(() => openFaces(c, false), 220); });
  c.addEventListener('pointerdown', e => { held = false; if (e.pointerType === 'mouse' || !e.target.closest('.react')) return; clearTimeout(timer); timer = setTimeout(() => { held = true; openFaces(c, true); navigator.vibrate?.(8); }, 330); });
  for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, e => { if (e.pointerType !== 'mouse') clearTimeout(timer); });
  c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('keydown', e => { if (e.key === 'ArrowRight' && e.target.matches('.react')) { openFaces(c, true); $('.faces button', c).focus(); } if (e.key === 'Escape') { openFaces(c, false); $('.react', c).focus(); } });
  for (const t of ['pointerover', 'focusin']) $('.faces', c).addEventListener(t, e => { const b = e.target.closest('[data-f]'); if (b) $('.hint', c).textContent = FACES[b.dataset.f][0]; });
});

// ---- replies, days, sharing
async function replies(id) {
  const p = byId(id);
  openSheet(`<h2>Replies</h2><p class="about">${esc(p.text)}</p><ul class="replies"><li class="none">Loading…</li></ul><form class="answer" data-id="${id}"><input maxlength="140" aria-label="Your reply" placeholder="Say something nice"><button class="main">Send</button></form><p class="msg" role="status"></p>`);
  const list = await api('replies?post=' + id).catch(() => null);
  $('.replies').innerHTML = !list ? '<li class="none">Replies didn’t load. Close this and try again.</li>' : list.length ? list.map(r => `<li>${esc(r.text)}</li>`).join('') : '<li class="none">No replies yet.</li>';
}
async function days() {
  openSheet('<h2>Past days</h2><div class="days">Loading…</div>');
  const list = await api('days').catch(() => null);
  $('.days').innerHTML = !list ? 'Past days didn’t load. Close this and try again.' : list.map(d => `<a href="${d.day === D.today ? '/' : '/d/' + d.day}" ${d.day === D.day && !D.from ? 'aria-current="page"' : ''}>${d.image ? `<img src="${esc(d.image)}" alt="">` : '<span></span>'}<b>${d.day === D.today ? 'Today' : longDay(d.day)}</b><em>${d.n} posts</em></a>`).join('');
}
async function share(b, id) {
  const url = `${location.origin}/p/${id}`;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) return navigator.share({ url, title: byId(id).text }).catch(() => {});
  try { await navigator.clipboard.writeText(url); } catch { return openSheet(`<h2>Share</h2><input class="copy" readonly value="${esc(url)}">`), $('.copy').select(); }
  b.innerHTML = ic.tick; b.setAttribute('aria-label', 'Link copied'); setTimeout(() => { b.innerHTML = ic.share; b.setAttribute('aria-label', 'Share'); }, 1500);
}

document.addEventListener('click', e => {
  const t = s => e.target.closest(s), id = t('.post')?.dataset.id; let b;
  if (b = t('.faces [data-f]')) { const c = b.closest('.cluster'), f = +b.dataset.f; openFaces(c, false); if (picked[id] !== f) react(id, f); $('.react', c).focus({ preventScroll: true }); }
  else if (b = t('.react')) { if (held) held = false; else { clearTimeout(timer); react(id, picked[id] ?? 0); } }
  else if (t('.talk')) replies(id);
  else if (b = t('.share')) share(b, id);
  else if (t('.sound')) setSound(!sound);
  else if (b = t('.play')) { const box = b.parentNode, s = mount(box); if (box.dataset.t[0] === 'y') { s.want = true; drive(s); } else box.classList.add('on'); }
  else if (t('.opensend')) { if (root.dataset.view === 'list' && innerWidth > 860 && t('.top')) $('aside textarea').focus(); else openSheet(sendForm()); }
  else if (t('.opendays')) days();
  else if (b = t('.switch button')) { setView(b.dataset.view); try { localStorage.setItem('view', b.dataset.view); } catch {} }
  else if (t('.prev')) go(-1); else if (t('.next')) go(1);
  else if (t('.theme')) { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} themeLabel(); }
  else if (t('.close') || e.target === sheet) sheet.close();
  else if (b = t('.addlink')) { const x = $('.linkbox', b.form); x.hidden = false; $('input', x).focus(); }
  else if (b = t('.drop')) { const f = b.closest('form'); attach(f, null); }
  if (!t('.cluster')) $$('.cluster.open').forEach(c => openFaces(c, false));
});

// ---- posting
const added = new WeakMap();
const msg = (f, s, bad) => { const m = $('.msg', f); m.textContent = s; m.classList.toggle('bad', !!bad); };
function attach(f, a) {
  if (added.get(f)?.src) URL.revokeObjectURL(added.get(f).src);
  added.set(f, a); const g = $('.got', f); g.hidden = !a; $('.linkbox', f).hidden = true; $('.url', f).value = ''; $('input[type=file]', f).value = '';
  if (!a) return void (g.innerHTML = '');
  const pic = a.src ? (a.blob.type.startsWith('image') ? `<img src="${a.src}" alt="">` : `<video src="${a.src}" muted playsinline></video>`) : a.link.image ? `<img src="${esc(a.link.image)}" alt="">` : `<span class="noimg">${ic.link}</span>`;
  g.innerHTML = `${pic}<span><b>${a.src ? (a.blob.type.startsWith('image') ? 'Photo added' : 'Video added') : esc(a.link.site)}</b>${a.src ? '' : esc(a.link.title)}</span><button type="button" class="ghost drop" aria-label="Remove">${ic.x}</button>`;
}
async function addLink(f, url) {
  msg(f, 'Opening the link…');
  try { attach(f, { link: await api('unfurl?url=' + encodeURIComponent(url)) }); msg(f, 'No name needed. We read each one before it goes up.'); return true; } catch (e) { msg(f, e.message, true); }
}
async function addFile(f, file) {
  msg(f, 'Getting it ready…');
  try {
    let blob;
    if (file.type.startsWith('image/')) {
      // Redrawing the photo shrinks it and drops the location and camera details stored inside.
      const im = await createImageBitmap(file).catch(() => { throw new Error('That photo didn’t open. Try a JPG or PNG.'); });
      const k = Math.min(1, 1800 / Math.max(im.width, im.height)), c = Object.assign(document.createElement('canvas'), { width: im.width * k, height: im.height * k });
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85));
    } else {
      if (file.size > 95e6) throw new Error('That video is over 95 MB. Try a shorter one.');
      const v = document.createElement('video'), src = URL.createObjectURL(file); v.preload = 'metadata'; v.src = src;
      const len = await new Promise((r, no) => { v.onloadedmetadata = () => r(v.duration); v.onerror = () => no(new Error('That video didn’t open. Try an MP4.')); }).finally(() => URL.revokeObjectURL(src));
      if (len > 61) throw new Error('Videos can be up to 60 seconds. Trim it and try again.');
      blob = file.type === 'video/webm' ? file : await stripLocation(file);
    }
    attach(f, { blob, src: URL.createObjectURL(blob) }); msg(f, 'No name needed. We read each one before it goes up.');
  } catch (e) { msg(f, e.message, true); }
}
const findUrl = s => s.match(/https?:\/\/\S+/)?.[0];
document.addEventListener('paste', e => {
  const f = e.target.closest?.('.send'); if (!f) return;
  const file = [...e.clipboardData.files].find(x => /^(image|video)\//.test(x.type)); if (file) { e.preventDefault(); return addFile(f, file); }
  const s = e.clipboardData.getData('text').trim(), u = findUrl(s);
  if (u && u === s) { e.preventDefault(); addLink(f, u).then(ok => { if (!ok) { $('.linkbox', f).hidden = false; $('.url', f).value = u; } }); }
});
document.addEventListener('change', e => { const f = e.target.closest('.send'); if (!f) return; if (e.target.type === 'file' && e.target.files[0]) addFile(f, e.target.files[0]); else if (e.target.matches('.url') && e.target.value.trim()) addLink(f, e.target.value.trim()); });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, b = $('.main', f);
  if (f.matches('.answer')) {
    const i = $('input', f), m = f.nextElementSibling; if (!i.value.trim()) return i.focus(); b.disabled = true;
    try { await api('reply', { post: f.dataset.id, text: i.value }); i.value = ''; m.className = 'msg'; m.textContent = 'Thank you. It shows here once we’ve read it.'; } catch (x) { m.className = 'msg bad'; m.textContent = x.message; }
    b.disabled = false; return;
  }
  if (b.disabled) return; b.disabled = true;
  try {
    if ($('.url', f).value.trim() && !await addLink(f, $('.url', f).value.trim())) return;
    const a = added.get(f), text = $('textarea', f).value.trim();
    if (!text && !a) return $('textarea', f).focus();
    msg(f, a?.blob ? 'Sending. Keep this open…' : 'Sending…');
    const type = a?.blob?.type;
    const { id } = await api('send', { text, place: $('.place', f).value, link: a?.link?.url, file: type, question: f.dataset.q ? +f.dataset.q : null });
    if (a?.blob) await api('file/' + id, null, { method: 'PUT', headers: { 'content-type': type }, body: a.blob });
    store.set('sent', { ...store.get('sent', {}), [id]: -1 });
    attach(f, null);
    f.innerHTML = `<div class="thanks">${face(0)}<h2>Got it. Thank you.</h2><p>It goes up once we’ve read it${f.dataset.q ? ', in tomorrow’s feed' : ''}.</p></div>`;
  } catch (x) { msg(f, x.message, true); } finally { b.disabled = false; }
});

// Tells someone their own post is up, once when it appears and again whenever more people react.
async function mine() {
  const sent = store.get('sent', {}), ids = Object.keys(sent).slice(-30); if (!ids.length || D.from || D.one) return;
  const p = (await api('mine?ids=' + ids).catch(() => [])).filter(p => p.n > sent[p.id]).sort((a, b) => b.n - a.n)[0]; if (!p) return;
  store.set('sent', { ...sent, [p.id]: p.n });
  if (scrollY > 80) return;
  $('main').insertAdjacentHTML('afterbegin', `<article class="post note yours" style="--c:#ffd84d"><div class="say"><p>${p.n ? `${p.n.toLocaleString('en-GB')} ${p.n === 1 ? 'person' : 'people'} smiled at yours.` : 'Your post is up.'}</p>${p.text ? `<span class="q">${esc(p.text)}</span>` : ''}</div><div class="acts"><a class="main" href="/p/${p.id}">See it</a></div></article>`);
  scrollTo({ top: 0, behavior: 'instant' }); mark();
}
setView(root.dataset.view); themeLabel(); mine();
