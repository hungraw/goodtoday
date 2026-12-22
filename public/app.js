const D = JSON.parse(document.getElementById('data').textContent || '{"posts":[]}');
const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
let me = store.get('me'); if (!me) store.set('me', me = crypto.randomUUID());
const picked = store.get('picked', {}), saved = new Set(store.get('saved', []));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const svg = (d, c = '') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ic = {
  anon: svg('<path d="M3.500 11.500h17M6.500 11.500l1.400-5.800q.3-1.100 1.400-.8l2.700.7 2.700-.7q1.100-.3 1.400.8l1.400 5.800M10.300 16.300q1.700-1.200 3.400 0"/><circle cx="7.600" cy="16.700" r="2.700"/><circle cx="16.400" cy="16.700" r="2.700"/>'), xlogo: svg('<path d="M17.800 3.500h3l-6.600 7.600L22 21h-6.100l-4.700-6.200L5.700 21H2.600l7.100-8.100L2.200 3.500h6.200l4.300 5.700Zm-1.100 15.700h1.700L7.500 5.200H5.700Z" fill="currentColor" stroke="none"/>'),
  save: svg('<path d="M7 4.500h10a1.500 1.500 0 0 1 1.500 1.500v13.500L12 15.500l-6.500 4V6A1.500 1.500 0 0 1 7 4.500Z"/>', 'mark'),
  share: svg('<path d="M12 15V4M8 7.6 12 3.8l4 3.8M5 12.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5.5"/>'), tick: svg('<path d="m5.5 12.5 4.2 4.2 8.8-9.2"/>'),
  out: svg('<path d="M8 16.500 16.500 8M9.500 7.500h7.500V15"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'), link: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>'),
  photo: svg('<rect x="3.500" y="5" width="17" height="14" rx="3.500"/><circle cx="9" cy="10" r="1.500"/><path d="m5 17.500 4.500-4 3 2.500 3-3 4 3.500"/>'),
  play: svg('<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>'), top: svg('<path d="M6 5.500h12M12 19.500V9.500M7 14l5-5 5 5"/>'), up: svg('<path d="m6 14.500 6-6 6 6"/>'), down: svg('<path d="m6 9.500 6 6 6-6"/>'), x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  talk: svg('<path d="M12 4.500c-4.700 0-8.500 3.100-8.500 7 0 2.200 1.200 4.200 3.200 5.500L6 20l3.700-1.700c.7.1 1.500.2 2.300.2 4.700 0 8.500-3.100 8.500-7s-3.800-7-8.500-7Z"/>'),
  mute: svg('<path d="M4.500 9.500v5h3l4.500 4v-13l-4.500 4zM16 9.500l5 5M21 9.500l-5 5"/>'), loud: svg('<path d="M4.500 9.500v5h3l4.500 4v-13l-4.500 4zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'),
  list: svg('<rect x="4" y="4.500" width="16" height="6" rx="2"/><rect x="4" y="13.500" width="16" height="6" rx="2"/>'), one: svg('<rect x="6.500" y="3.500" width="11" height="17" rx="3"/>'),
  pin: svg('<path d="M12 20.500c4.200-4.300 6.500-7.600 6.500-10.500a6.500 6.500 0 0 0-13 0c0 2.900 2.300 6.200 6.500 10.500Z"/><circle cx="12" cy="10" r="2.300"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 3.500v1.700M12 18.800v1.700M3.500 12h1.700M18.800 12h1.700M6 6l1.200 1.200M16.800 16.800 18 18M18 6l-1.200 1.200M7.200 16.800 6 18"/>'),
  moon: svg('<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10Z"/>'),
};
const TURN = {
  heart: svg('<path d="M12 19.500C6.500 15.800 4 13 4 9.700a4.200 4.200 0 0 1 8-1.900 4.200 4.200 0 0 1 8 1.900c0 3.300-2.500 6.100-8 9.800Z"/>'), leaf: svg('<path d="M5 19c0-9 5-14 14.500-14C19.500 14 15 18 8 16.500M5 19c1.500-4 4.500-7 8.500-8.500"/>'),
  eye: svg('<path d="M3 12c2.400-4 5.400-6 9-6s6.600 2 9 6c-2.400 4-5.400 6-9 6s-6.600-2-9-6Z"/><circle cx="12" cy="12" r="2.800"/>'), pen: svg('<path d="m5 19 .9-4L15.700 5.200a2.200 2.200 0 0 1 3.100 3.100L9 18.100 5 19ZM13.800 7.100l3.100 3.100"/>'),
  bag: svg('<path d="M9 7.500 7.500 4.500h9L15 7.500M9 7.500h6c3 2.500 4 5 4 7.500 0 3-2 4.500-7 4.500S5 18 5 15c0-2.500 1-5 4-7.500Z"/>'), bowl: svg('<path d="M4 12h16a8 8 0 0 1-5 7.300H9A8 8 0 0 1 4 12ZM9.500 8.500q-1.200-1.500 0-3M14.500 8.500q-1.200-1.500 0-3"/>'),
  house: svg('<path d="m4 11.500 8-7 8 7M6.500 9.500V19h11V9.500M10.200 19v-5h3.600v5"/>'), star: svg('<path d="m12 4 2.400 5.200 5.600.6-4.200 3.800 1.200 5.600-5-2.900-5 2.900 1.200-5.600L4 9.800l5.600-.6L12 4Z"/>'),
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
// Saved posts live on this device; only their contents come from the server.
if (D.list === 'saved' && saved.size) D.posts = await api('saved?ids=' + [...saved].reverse().slice(0, 300)).catch(() => (D.failed = true, []));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const longDay = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(d + 'T00:00Z').toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
const TINTS = ['#ffd84d', '#8fd8ff', '#ffb3c7', '#b8e986', '#d3c1ff', '#ffbe85'];
const num = s => [...s].reduce((h, c) => h * 31 + c.charCodeAt(0) >>> 0, 7);

// Small previews use YouTube's 10 KB picture, which has the video in its middle, instead of the full-size one.
const thumb = src => { const v = src.match(/ytimg\.com\/vi\w*\/([\w-]+)\/oar2/)?.[1]; return v ? `<i class="thumb" style="background-image:url(https://i.ytimg.com/vi_webp/${v}/hqdefault.webp)"></i>` : `<img class="thumb" src="${esc(src)}" alt="">`; };

// ---- posts
const who = p => {
  if (p.visitor) return `<span class="av anon">${face(0)}</span><b>${esc(p.place ? 'Someone in ' + p.place : 'Someone')}</b>${p.url ? `<a class="via" href="${esc(p.url)}" target="_blank" rel="noopener nofollow">${esc(p.source || 'link')}</a>` : ''}`;
  // Subreddits and sites found through them have no logo here.
  if (/^r\/|\.\w+$/.test(p.source)) return `<span class="av">${p.source.startsWith('r/') ? 'r/' : esc(p.source[0].toUpperCase())}</span><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.source)}</a>`;
  return `<span class="av">${esc(p.source[0])}<img src="/av/${slug(p.source)}.jpg" alt="" loading="lazy"></span><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.source)}</a>`;
};
const media = (p, i) => {
  if (p.embed) {
    const [t, v] = p.embed.split(':');
    // Chrome only plays the first kind with crossorigin set. Browsers that can't play it take a later one, which has no sound.
    if (t === 'rd') return `<div class="media clip"><video crossorigin="anonymous" poster="${esc(p.image)}" muted loop playsinline preload="none"><source src="https://v.redd.it/${esc(v)}/HLSPlaylist.m3u8" type="application/vnd.apple.mpegurl">${[720, 480, 360].map(h => `<source src="https://v.redd.it/${esc(v)}/CMAF_${h}.mp4" type="video/mp4">`).join('')}</video></div>`;
    return `<div class="media vid ${t}" data-t="${t}" data-v="${esc(v)}">${p.image ? `<img src="${esc(p.image)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>` : ''}<button class="play" aria-label="Play video">${ic.play}</button></div>`;
  }
  if (p.kind === 'clip') return `<div class="media clip"><video src="${esc(p.image)}" muted loop playsinline preload="none"></video></div>`;
  if (p.image) return p.url ? `<a class="media pic${p.visitor ? ' sq' : ''}" href="${esc(p.url)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${esc(p.image)}" alt="" loading="lazy"></a>` : `<div class="media pic sq"><img src="${esc(p.image)}" alt="" loading="lazy"></div>`;
  return '';
};
const reactInner = p => {
  const mine = picked[p.id], top = p.faces.slice(0, 2).map(f => f[0]);
  const show = mine != null ? [mine, ...top.filter(f => f !== mine)].slice(0, 2) : top.length ? top : [0];
  return `<span class="stack">${show.map(face).join('')}</span><span class="lbl">${FACES[mine ?? 0][0]}</span>${p.n ? `<em>${p.n.toLocaleString('en-GB')}</em>` : ''}`;
};
const acts = p => `<div class="acts"><div class="cluster" data-id="${p.id}"><button class="react" aria-pressed="${picked[p.id] != null}">${reactInner(p)}</button><div class="faces" role="group" aria-label="Reactions" inert>${FACES.map((f, i) => `<button data-f="${i}" aria-label="${f[0]}">${face(i)}</button>`).join('')}<span class="hint" aria-hidden="true"></span></div></div>
  <button class="ghost talk" aria-label="Replies">${ic.talk}${p.replies ? `<em>${p.replies}</em>` : ''}</button><button class="ghost save" aria-pressed="${saved.has(p.id)}" aria-label="Save">${ic.save}</button><button class="ghost share" aria-label="Share">${ic.share}</button></div>`;
// Repliers have no names, only a colour and a face that stay the same within one post.
const COLOURS = ['Yellow', 'Blue', 'Pink', 'Green', 'Purple', 'Orange'];
const person = n => `<span class="av anon" style="--c:${TINTS[n % 6]}">${face(Math.floor(n / 6) % 4)}</span>`;
// Someone sent this link, unlike a tap on a post elsewhere on the site.
const shared = D.one && !document.referrer.startsWith(location.origin);
const HUES = [195, 28, 222, 342, 150, 265, 12, 205, 115, 320];
const article = (p, i) => {
  const m = media(p, i), note = !m;
  return `<article class="post ${note ? 'note' + (p.text.length > 140 ? ' long' : '') : 'has'}" data-id="${p.id}" style="--c:${TINTS[num(p.id) % TINTS.length]};--h:${HUES[i % HUES.length]}">
  <div class="who">${who(p)}${p.country && !D.from ? `<a class="chip" href="/from/${encodeURIComponent(p.country)}">${esc(p.country)}</a>` : ''}</div>
  <div class="say">${shared && p.id === D.one ? '<span class="chip shared">Shared with you</span>' : ''}${p.question ? `<span class="q">${esc(p.question)}</span>` : ''}${p.text ? `<p>${esc(p.text)}</p>` : ''}</div>${m}${acts(p)}
  ${p.reply ? `<button class="peek talk">${person(0)}<span>${esc(p.reply)}</span></button>` : ''}
  ${p.turn ? `<a class="turn" href="${esc(p.turn.url)}" target="_blank" rel="noopener"><i>${TURN[p.turn.icon]}</i><span><small>Do something like this</small><b>${esc(p.turn.label)}</b></span>${ic.out}</a>` : ''}</article>`;
};
const ANON = 'Posted anonymously, after a quick check.';
const EXAMPLES = ['The bus driver waited for me this morning…', 'My neighbour left soup at the door…', 'A stranger ran after me with my wallet…', 'Grandma beat everyone at cards again…', 'Someone pumped up my flat bike tyre…', 'The whole street came out to clear the snow…'];
const sendForm = (q = null) => `<form class="send" novalidate data-q="${q ? q.n : ''}"><h2>${q ? esc(q.text) : 'Seen something good?'}</h2>
  <textarea rows="${q ? 3 : 4}" maxlength="280" aria-label="${q ? esc(q.text) : 'What happened'}" placeholder="${q ? 'Your answer' : EXAMPLES[0]}" ${q ? '' : 'data-spin'}></textarea>
  <div class="got" hidden></div>
  <label class="field">${ic.pin}<input class="place" maxlength="60" aria-label="Where" placeholder="Where? A town is plenty" autocomplete="off"></label>
  <div class="row"><label class="ghost pick" title="Add a photo or video">${ic.photo}<input type="file" aria-label="Add a photo or video" accept="image/*,video/mp4,video/quicktime,video/webm"></label><div class="ghost addlink"><button type="button" class="linkbtn" aria-label="Add a link" aria-expanded="false" title="Add a link">${ic.link}</button><input class="url" inputmode="url" aria-label="Link" placeholder="Paste a link" autocomplete="off" inert></div><button class="main">Post it</button></div>
  <p class="msg" role="status">${ic.anon}${ANON}</p></form>`;
const top = [...D.posts].filter(p => p.n).sort((a, b) => b.n - a.n)[0];
const small = p => `<a class="best" href="/p/${p.id}">${p.image && p.kind !== 'clip' ? thumb(p.image) : `<span class="av anon">${face(0)}</span>`}<span><b>${D.day === D.today ? 'Today’s' : 'The day’s'} favourite</b>${esc(p.text)}</span></a>`;
const isToday = D.day === D.today && !D.from && !D.list;
const hat = /-12-|-01-0[1-6]/.test(D.today) ? '<svg class="hat" viewBox="0 0 48 34" aria-hidden="true"><path d="M7 25C9 11 18 3 28 3c8 0 14 6 15 15-3-4-6-5-9-5 3 3 4 7 4 12Z" fill="#e5383b"/><rect x="3" y="22.500" width="39" height="9.500" rx="4.750" fill="#fff"/><circle cx="42.500" cy="18.500" r="4.800" fill="#fff"/></svg>' : '';
const week = D.week?.length && D.list !== 'week' ? `<a class="week" href="/week"><span class="cap">${face(0)}${hat}</span><span><b>Best of the week</b><small>7 posts worth another look</small></span><span class="fan">${D.week.map(thumb).join('')}</span></a>` : '';
const END = D.failed ? ['Your saved posts didn’t load.', 'Check your connection and reload.'] : D.list === 'saved' ? D.posts.length ? ['That’s everything you saved.', 'Saved on this device only.'] : ['Nothing saved yet.', 'Tap the bookmark on a post to keep it here.'] : D.list ? ['That’s the best of the week.', ''] : null;
const fin = `<article class="post fin"><div class="end"><span class="cap">${face(0)}${hat}</span><h2>${END ? END[0] : D.from ? `That’s all from ${esc(D.from)} so far.` : isToday ? 'That’s today’s good news.' : `That was ${longDay(D.day)}.`}</h2>
  <p>${END ? END[1] : D.from ? '' : (D.people ? `${D.people.toLocaleString('en-GB')} ${D.people === 1 ? 'person' : 'people'} smiled${isToday ? ' today' : ''}. ` : '') + (isToday ? 'More tomorrow.' : '')}</p>
  ${top && !D.from && !D.list ? small(top) : ''}<div class="row"><button class="main opensend">Add something good</button>${isToday ? '' : '<a class="ghost" href="/">See today</a>'}<button class="ghost opendays">See another day</button></div>${foot()}</div></article>`;
function foot() { return '<div class="foot"><a href="https://poidh.xyz/base/bounty/1627" target="_blank" rel="noopener">Made for poidh bounty #1627</a></div>'; }

// ---- page
const where = D.list ? { week: 'Best of the week', saved: 'Saved' }[D.list] : D.from ? D.from : D.day !== D.today ? longDay(D.day, { day: 'numeric', month: 'long' }) : null;
$('.top').innerHTML = `<div><a class="brand" href="/" aria-label="goodtoday, today’s feed">${face(0)}<span>goodtoday</span></a>${where ? `<a class="chip where" href="/" aria-label="${esc(where)}, back to today"><span>${esc(where)}</span>${ic.x}</a>` : ''}<span class="gap"></span><span class="left"></span>
  <div class="switch" role="group" aria-label="View"><button data-view="list" aria-label="List">${ic.list}</button><button data-view="one" aria-label="One at a time">${ic.one}</button></div>
  <button class="ghost sound" aria-label="Turn sound on">${ic.mute}</button><button class="ghost theme"></button><a class="ghost tosaved" href="/saved" aria-label="Saved posts" ${D.list === 'saved' ? 'aria-current="page"' : ''}>${ic.save}<em>${saved.size || ''}</em></a><button class="main opensend" aria-label="Post something good"><span>Post</span>${ic.plus}</button></div>`;
const cards = D.posts.map(article);
if (D.question) cards.splice(Math.min(3, cards.length), 0, `<article class="post ask">${sendForm(D.question)}</article>`);
$('main').innerHTML = cards.join('') + fin;
if (week && isToday && !D.one && D.posts.length) { $('.post').classList.add('lead'); $('.post').insertAdjacentHTML('afterbegin', week); }
$('aside').innerHTML = week + sendForm() + foot();
document.body.insertAdjacentHTML('beforeend', `<div class="corner">${week}</div><div class="wash" aria-hidden="true"><i></i><i></i></div><button class="ghost totop" aria-label="Back to the top">${ic.top}</button><div class="nav"><button class="ghost prev" aria-label="Previous">${ic.up}</button><b></b><button class="ghost next" aria-label="Next">${ic.down}</button><button class="main opensend" aria-label="Add something good">${ic.plus}</button></div>
  <dialog class="sheet"><button class="ghost close" aria-label="Close">${ic.x}</button><div class="in"></div></dialog>`);
document.addEventListener('error', e => { if (e.target.matches?.('.av img')) e.target.remove(); else if (e.target.src?.includes('/vi_webp/')) e.target.src = e.target.src.replace('/vi_webp/', '/vi/').replace('.webp', '.jpg'); else if (e.target.matches?.('.got img')) e.target.outerHTML = `<span class="noimg">${ic.link}</span>`; else if (e.target.matches?.('.pic img')) e.target.closest('.media').remove(); }, true);
const byId = id => D.posts.find(p => p.id === id);
const posts = () => $$('.post');
const sheet = $('.sheet');
const openSheet = (html, cls = '') => { $('.in').innerHTML = html; sheet.className = 'sheet ' + cls; sheet.showModal(); play(); };
sheet.addEventListener('close', () => play());

// ---- where you are: one post at a time scrolls inside <main>, the list scrolls the page
const main = $('main'), isOne = () => root.dataset.view === 'one';
let cur = 0, marked;
const NOTE = p => p?.matches('.note, .ask');
const washes = $$('.wash i');
function mark() {
  const ps = posts(), p = ps[cur], one = isOne(), now = cur + one + ps.length * 2; if (!p || now === marked) return; marked = now;
  const total = ps.length - 1, left = total - cur;
  root.classList.toggle('bright', one && NOTE(p)); root.classList.toggle('plain', one && p.matches('.fin')); if (p.matches('.fin')) p.classList.add('seen'); root.classList.toggle('far', cur > (one ? 0 : 1));
  // Two layers fade over each other, which the graphics chip does alone; animating a colour would repaint the page every frame.
  if (one) { const c = NOTE(p) ? p.style.getPropertyValue('--c') || '#ffd84d' : p.matches('.fin') ? 'var(--bg)' : `hsl(${p.style.getPropertyValue('--h')} var(--wash))`; washes.reverse(); washes[0].style.background = c; washes[0].className = 'on'; washes[1].className = ''; }
  $('.nav b').textContent = cur < total ? `${cur + 1} of ${total}` : 'done';
  $('.left').textContent = !isToday || one ? '' : left ? `${left} left today` : 'all caught up';
  play(); clearTimeout(mark.t); mark.t = setTimeout(prepare, 260);
}
// Fires only when a post crosses the middle of the screen, so nothing is measured while scrolling.
const middle = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const i = posts().indexOf(e.target); if (i >= 0 && performance.now() > still) { cur = i; mark(); } } }, { rootMargin: '-50% 0px -50% 0px' });
const watchPosts = () => { middle.disconnect(); posts().forEach(p => middle.observe(p)); };
let still = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const toPost = () => { if (isOne()) main.scrollTop = Math.round(cur * main.scrollHeight / posts().length); else posts()[cur].scrollIntoView({ behavior: 'instant', block: 'start' }); };
// Moves straight to a post, then slides it in with a transform, which stays smooth even while a video is loading.
function go(i) {
  const ps = posts(); i = Math.max(0, Math.min(ps.length - 1, i));
  const step = i - cur, one = isOne(); if (!step) return;
  if (!one && Math.abs(step) < 3) { ps[i].scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth', block: 'start' }); return; }
  const h = innerHeight, near = one && Math.abs(step) === 1, from = near ? Math.sign(step) * h - adrift() + new DOMMatrix(getComputedStyle(ps[cur]).transform).m42 : Math.sign(step) * 60;
  still = performance.now() + 120; cur = i; toPost();
  // Snapping follows transforms, so it would fight the slide.
  if (one) { main.style.scrollSnapType = 'none'; clearTimeout(go.t); go.t = setTimeout(() => { main.style.scrollSnapType = ''; }, 500); }
  if (!calm.matches) for (const p of near ? ps.slice(Math.max(0, i - 2), i + 3) : [ps[i]]) {
    p.getAnimations().forEach(a => a.id === 'go' && a.cancel());
    p.animate(near ? [{ transform: `translateY(${from}px)` }, { transform: 'none' }] : [{ transform: `translateY(${from}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { id: 'go', duration: near ? 460 : 320, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  mark();
}
// One flick of a trackpad or one notch of a wheel moves one post; the glide after a flick is ignored.
let lastWheel = 0, lastGo = -1e3, usual = 0, sum = 0, gliding = false;
main.addEventListener('wheel', e => {
  if (!isOne() || e.ctrlKey || e.target.scrollHeight > e.target.clientHeight && e.target.matches('textarea')) return; e.preventDefault();
  // Speed, not size: a busy browser merges several wheel events into one big one.
  const now = e.timeStamp, d = e.deltaY * (e.deltaMode ? 30 : 1), gap = now - lastWheel, speed = Math.abs(d) / Math.max(gap, 8);
  if (gap > 140) { sum = 0; usual = 0; gliding = false; }
  lastWheel = now; sum += d;
  const notch = d % 100 === 0 && e.wheelDeltaY % 120 === 0, flick = now - lastGo > 380 && (notch || speed > 1 && speed > usual * 1.6);
  usual = usual * .75 + speed * .25;
  if (gliding ? !flick : Math.abs(sum) < 8) return;
  gliding = true; lastGo = now; sum = 0; go(cur + Math.sign(d));
}, { passive: false });
// A wheel over a video player scrolls <main> without telling us. Turn that into one whole move, so it never rests halfway.
const adrift = () => isOne() ? main.scrollTop - cur * main.scrollHeight / posts().length : 0;
let rest, lastDrift = 0, touching = false;
const mouse = matchMedia('(pointer: fine)');
for (const t of ['touchstart', 'touchend', 'touchcancel']) addEventListener(t, e => { touching = e.touches.length > 0; }, { passive: true });
main.addEventListener('scroll', () => {
  const off = adrift(), now = performance.now(); if (Math.abs(off) < 2 || now < still) return;
  const fresh = now - lastDrift > 160; lastDrift = now; clearTimeout(rest);
  if (mouse.matches && !touching && fresh && now - lastGo > 300 && Math.abs(off) < innerHeight / 2) { lastGo = lastWheel = now; gliding = true; usual = 9; return go(cur + Math.sign(off)); }
  rest = setTimeout(() => { if (!touching && Math.abs(adrift()) > 2) toPost(); }, 180);
}, { passive: true });
function setView(v) {
  const i = cur; root.dataset.view = v; still = performance.now() + 120;
  $$('.switch button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
  cur = i; toPost(); mark();
}
addEventListener('resize', () => { still = performance.now() + 120; if (isOne()) toPost(); });
addEventListener('keydown', e => {
  if (e.target.matches('input, textarea') || sheet.open || e.metaKey || e.ctrlKey || e.altKey) return;
  const one = isOne(), d = { j: 1, k: -1, ...(one ? { ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1 } : {}) }[e.key];
  if (d) { e.preventDefault(); go(cur + d); }
  else if (one && (e.key === 'Home' || e.key === 'End')) { e.preventDefault(); go(e.key === 'Home' ? 0 : posts().length - 1); }
  else if (one && e.key === ' ' && !e.target.closest('button, a')) { e.preventDefault(); tapVideo($('.vid, .clip', posts()[cur])); }
  else if (e.key === 'm') setSound(!sound);
});

// ---- video: the next one loads ahead, only the one in view plays
let sound = false; const players = new Map();
const HOST = { y: 'https://www.youtube.com', t: 'https://www.tiktok.com' };
// TikTok's player stays silent unless told to autoplay; if it starts too early it is paused below.
const SRC = { y: v => `${HOST.y}/embed/${v}?enablejsapi=1&mute=1&playsinline=1&loop=1&playlist=${v}&rel=0&origin=${encodeURIComponent(location.origin)}`, t: v => `${HOST.t}/player/v1/${v}?autoplay=1&muted=1&loop=1&rel=0`, i: v => `https://www.instagram.com/reel/${v}/embed/` };
const TT = { playVideo: 'play', pauseVideo: 'pause', mute: 'mute', unMute: 'unMute' };
const send = (s, m) => s.f.contentWindow?.postMessage(m, HOST[s.t]);
const say = (s, func) => send(s, s.t === 'y' ? JSON.stringify({ event: 'command', func, args: [], id: 1, channel: 'widget' }) : { type: TT[func], 'x-tiktok-player': true });
function mount(box) {
  if (players.has(box) || box.dataset.off) return players.get(box);
  const f = document.createElement('iframe'), t = box.dataset.t[0];
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = 'Video'; f.tabIndex = isOne() && t !== 'i' ? -1 : 0;
  const s = { f, t, ready: false, want: false, state: -1, tries: 0 };
  // Replaces the frame's page, so a second try leaves nothing in the back button's history.
  const load = () => f.contentWindow?.location.replace(SRC[t](box.dataset.v));
  // TikTok turns some browsers away; if it still does on the second try, link to the video instead.
  s.retry = () => { if (!players.has(box)) return; s.ready = false; if (s.tries++ < 2) load(); else { unmount(box); box.dataset.off = 1; $('.play', box).setAttribute('aria-label', 'Watch on TikTok'); } };
  f.onload = () => {
    clearInterval(s.hello);
    if (t === 'y') s.hello = setInterval(() => send(s, JSON.stringify({ event: 'listening', id: 1, channel: 'widget' })), 200);
    else if (t === 't') { clearTimeout(s.wait); s.wait = setTimeout(() => s.ready || s.retry(), 6000); }
    else box.classList.add('on');
  };
  if (t === 'i') f.scrolling = 'no';
  f.src = SRC[t](box.dataset.v);
  if (t === 'y') s.wait = setTimeout(() => s.ready || load(), 8000);
  players.set(box, s); box.append(f); return s;
}
function unmount(box) { const s = players.get(box); if (!s) return; clearInterval(s.hello); for (const t of ['wait', 'show', 'again', 'check']) clearTimeout(s[t]); s.f.remove(); players.delete(box); box.classList.remove('on'); }
function drive(s) {
  clearTimeout(s.again); if (!s.ready) return;
  if (!s.want) return say(s, 'pauseVideo');
  say(s, sound ? 'unMute' : 'mute'); say(s, 'playVideo');
  // A player sometimes drops its first command, so ask again until it moves.
  let asks = 0; const ask = () => { if (s.want && ![1, 2, 3].includes(s.state) && asks++ < 8) { say(s, 'playVideo'); s.again = setTimeout(ask, 500); } }; s.again = setTimeout(ask, 500);
  // Some phones refuse to start with sound; fall back to silent rather than a frozen picture.
  if (sound) { clearTimeout(s.check); s.check = setTimeout(() => { if (s.want && sound && s.state !== 1 && s.state !== 3) { setSound(false); } }, 2500); }
  // If the browser will not start it for us, show the player so its own button can be pressed.
  clearTimeout(s.show); s.show = setTimeout(() => { if (s.want && s.state !== 1 && s.state !== 2) s.f.parentNode?.classList.add('on', 'own'); }, 4000);
}
addEventListener('message', e => {
  if (!Object.values(HOST).includes(e.origin)) return;
  let d = e.data; if (typeof d === 'string') try { d = JSON.parse(d); } catch { return; }
  for (const [box, s] of players) if (s.f.contentWindow === e.source) {
    if (d.type === 'onPlayerError') { clearTimeout(s.wait); s.wait = setTimeout(s.retry, 400 * s.tries); return; }
    const st = s.t === 'y' ? d.info?.playerState : d.type === 'onStateChange' ? d.value : null;
    if (typeof st === 'number') { s.state = st; if (st === 1) { box.classList.add('on'); if (!s.want) say(s, 'pauseVideo'); } }
    if (!s.ready && ['onReady', 'initialDelivery', 'infoDelivery', 'onPlayerReady'].includes(d.event ?? d.type)) { s.ready = true; clearInterval(s.hello); drive(s); }
  }
});
const near = new Map();
// Which video should be playing now.
function inView() {
  if (sheet.open || document.hidden) return null;
  if (isOne()) return $('.vid, .clip', posts()[cur]);
  let best = null, most = 0.55; for (const [b, r] of near) if (r > most) { most = r; best = b; } return best;
}
function play() {
  const best = inView();
  for (const [b, s] of players) { const w = b === best; if (w !== s.want) { s.want = w; if (!w && s.t === 'i') unmount(b); else drive(s); } }
  $$('.clip video').forEach(v => { if (v.parentNode === best) { v.muted = !sound; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); } else if (!v.paused) v.pause(); });
}
// The address follows the post on screen, so copying it shares that post. The first post keeps the feed's own address.
const home = location.pathname;
function address() {
  const id = isOne() && cur && posts()[cur].dataset.id, to = id ? '/p/' + id : home;
  if (location.pathname !== to) try { history.replaceState(id ? { home } : null, '', to); } catch {}
}
// Runs once scrolling has stopped: loading players mid-scroll is what makes feeds stutter.
function prepare() {
  const ps = posts(); address();
  ps.forEach((p, i) => {
    const d = i - cur; if (d >= 0 && d < 3) $$('img[loading=lazy]', p).forEach(m => { m.loading = 'eager'; });
    if (d >= 0 && d < 3) $$('.clip video[preload=none]', p).forEach(v => { v.preload = 'auto'; });
    $$('.vid', p).forEach(b => { if (d === 0 || d === 1 && !sheet.open) mount(b); else if (d < -1 || d > 2) unmount(b); });
  });
  play();
}
const seen = new IntersectionObserver(es => { for (const e of es) near.set(e.target, e.intersectionRatio); if (!isOne()) play(); }, { threshold: [0, .2, .4, .55, .7, .9] });
document.addEventListener('visibilitychange', play);
function tapVideo(box) {
  if (!box) return;
// A video that nearly fits its frame fills it, instead of showing thin black edges.
document.addEventListener('loadedmetadata', e => {
  const v = e.target, fit = v.closest?.('.clip') && (v.videoWidth / v.videoHeight) / (v.clientWidth / v.clientHeight);
  if (fit > 0.85 && fit < 1.18) v.style.objectFit = 'cover';
}, true);
  if (box.dataset.off) return open(byId(box.closest('.post').dataset.id).url, '_blank', 'noopener');
  const v = $('video', box); if (v) return v.paused ? v.play() : v.pause();
  const s = mount(box); if (s.t === 'i') return;
  if (s.state === 1) say(s, 'pauseVideo'); else { s.want = true; drive(s); }
}
function setSound(on) {
  sound = on; $$('.sound').forEach(b => { b.innerHTML = on ? ic.loud : ic.mute; b.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); });
  for (const s of players.values()) if (s.want) drive(s);
  $$('.clip video').forEach(v => { if (!v.paused) v.muted = !on; });
}
const themeIcon = () => { const dark = root.dataset.theme === 'dark', b = $('.theme'); b.innerHTML = dark ? ic.sun : ic.moon; b.setAttribute('aria-label', dark ? 'Light mode' : 'Dark mode'); };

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
function paint(p, pop) { const b = $(`.cluster[data-id="${p.id}"] .react`); b.setAttribute('aria-pressed', picked[p.id] != null); b.innerHTML = reactInner(p); if (pop) { b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 500); burst(b, picked[p.id]); } }
// A few of the chosen faces float up from the button.
function burst(b, f) {
  if (calm.matches) return;
  for (let i = 0; i < 6; i++) {
    b.insertAdjacentHTML('afterend', `<span class="bit">${face(f)}</span>`);
    const x = (i - 2.5) * 24 + Math.random() * 12, y = -64 - Math.random() * 60, r = (Math.random() - .5) * 70, e = b.nextElementSibling;
    e.animate([{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { opacity: 1, offset: .75 }, { transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${.7 + Math.random() * .5})`, opacity: 0 }], { duration: 850 + Math.random() * 350, delay: i * 25, easing: 'cubic-bezier(.3,.6,.6,1)', fill: 'both' }).onfinish = () => e.remove();
  }
}
let timer, held = false;
const openFaces = (c, on) => { if (on) $$('.cluster.open').forEach(o => o !== c && openFaces(o, false)); c.classList.toggle('open', on); c.parentNode.classList.toggle('picking', on); $('.faces', c).inert = !on; if (on) { $('.hint', c).textContent = FACES[picked[c.dataset.id] ?? 0][0]; c.dataset.at = place(c); } };
// Below the button if there is room, otherwise above, but never over a video.
function place(c) {
  const r = c.getBoundingClientRect(), v = $('.vid, .clip', c.closest('.post'))?.getBoundingClientRect();
  if (innerHeight - r.bottom > 66) return 'below';
  return v && v.left < r.right && r.top - 62 < v.bottom ? 'beside' : 'above';
}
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
  const list = await api('replies?post=' + id, null, { headers: { 'x-me': me } }).catch(() => null);
  $('.replies').innerHTML = !list ? '<li class="none">Replies didn’t load. Close this and try again.</li>' : list.length ? list.map(r => `<li>${person(r.person)}<div><b>${COLOURS[r.person % 6]}${r.person > 5 ? ' ' + (Math.floor(r.person / 6) + 1) : ''}${r.you ? ' (you)' : ''}</b><p>${esc(r.text)}</p></div></li>`).join('') : '<li class="none">No replies yet.</li>';
}
async function days() {
  openSheet('<h2>Past days</h2><div class="days">Loading…</div>');
  const list = await api('days').catch(() => null);
  $('.days').innerHTML = !list ? 'Past days didn’t load. Close this and try again.' : list.map(d => `<a href="${d.day === D.today ? '/' : '/d/' + d.day}" ${d.day === D.day && !D.from && !D.list ? 'aria-current="page"' : ''}>${d.image ? thumb(d.image) : '<span></span>'}<b>${d.day === D.today ? 'Today' : longDay(d.day)}</b><em>${d.n} posts</em></a>`).join('');
}
function save(b, id) {
  const on = !saved.delete(id); if (on) saved.add(id);
  store.set('saved', [...saved]); b.setAttribute('aria-pressed', on);
  const to = $('.tosaved'), done = () => { $('em', to).textContent = saved.size || ''; };
  if (!on || calm.matches) return done();
  // The bookmark flies up to where saved posts live, which jumps as it lands.
  const [p, q] = [b, to].map(x => x.firstElementChild.getBoundingClientRect()), g = b.firstElementChild.cloneNode(true), at = (x, y, s) => ({ transform: `translate(${x}px,${y}px) scale(${s})` });
  g.classList.add('flying'); document.body.append(g);
  g.animate([{ ...at(p.x, p.y, 1), easing: 'cubic-bezier(.3,0,.6,1)' }, { ...at(p.x + (q.x - p.x) * .25, p.y - 46, 1.5), offset: .3, easing: 'cubic-bezier(.5,0,.3,1)' }, at(q.x, q.y, .9)], 680).onfinish = () => {
    g.remove(); done(); to.animate([{ transform: 'none' }, { transform: 'translateY(-9px) scale(1.12)', offset: .35 }, { transform: 'translateY(2px) scale(.96)', offset: .7 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
  };
}
let sharing;
async function share(b, id) {
  const p = byId(id), phone = navigator.share && matchMedia('(pointer: coarse)').matches, s = sharing = { p, phone, url: `${location.origin}/p/${id}` };
  openSheet(`<h2>Share</h2><div class="card"></div><div class="row"><button class="main sendlink">${phone ? 'Send link' : 'Copy link'}</button><a class="ghost sendx" href="https://x.com/intent/post?${new URLSearchParams({ text: 'This made my day.', url: s.url })}" target="_blank" rel="noopener">${ic.xlogo}Share to X</a><button class="ghost sendpic" disabled>${phone ? 'Send picture' : 'Save picture'}</button></div>`, 'sharing');
  s.blob = await (await import('/card.js' + new URL(import.meta.url).search)).card(p, b.closest('.post'), face(0)).catch(() => null);
  if (sharing !== s || !sheet.open || !$('.card')) return;
  if (!s.blob) return $('.card').remove(), $('.sendpic').remove();
  $('.card').innerHTML = `<img src="${s.src = URL.createObjectURL(s.blob)}" alt="Picture of this post">`; $('.sendpic').disabled = false;
}
sheet.addEventListener('close', () => { if (sharing?.src) URL.revokeObjectURL(sharing.src); sharing = null; });
async function sendLink(b) {
  const { url, phone, p } = sharing;
  if (phone) return navigator.share({ url, title: p.text }).catch(() => {});
  try { await navigator.clipboard.writeText(url); b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy link'; }, 1500); }
  catch { b.closest('.row').insertAdjacentHTML('beforebegin', `<input class="copy" readonly value="${esc(url)}">`); $('.copy').select(); }
}
function sendPic() {
  const file = new File([sharing.blob], 'goodtoday.jpg', { type: 'image/jpeg' });
  if (sharing.phone && navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {});
  Object.assign(document.createElement('a'), { href: sharing.src, download: file.name }).click();
}

document.addEventListener('click', e => {
  const t = s => e.target.closest(s), id = t('.post')?.dataset.id; let b;
  if (b = t('.faces [data-f]')) { const c = b.closest('.cluster'), f = +b.dataset.f; openFaces(c, false); if (picked[id] !== f) react(id, f); $('.react', c).focus({ preventScroll: true }); }
  else if (b = t('.react')) { if (held) held = false; else { clearTimeout(timer); react(id, picked[id] ?? 0); } }
  else if (t('.talk')) replies(id);
  else if (b = t('.save')) save(b, id);
  else if (b = t('.share')) share(b, id);
  else if (b = t('.sendlink')) sendLink(b);
  else if (b = t('.sendpic')) sendPic();
  else if (t('.sound')) setSound(!sound);
  else if (b = t('.play') ?? t('.clip')) { const again = e.timeStamp - (b.tapped ?? -999) < 320; b.tapped = again ? -999 : e.timeStamp; tapVideo(b.closest('.media')); if (again && picked[id] == null) react(id, 0); }
  else if (t('.opensend')) { if (root.dataset.view === 'list' && innerWidth > 860 && t('.top')) $('aside textarea').focus(); else openSheet(sendForm()); }
  else if (t('.opendays')) days();
  else if (b = t('.switch button')) { setView(b.dataset.view); try { localStorage.setItem('view', b.dataset.view); } catch {} }
  else if (t('.prev')) go(cur - 1); else if (t('.next')) go(cur + 1); else if (t('.totop')) go(0);
  else if (t('.brand') && isToday && !D.one) { e.preventDefault(); cur ? go(0) : location.reload(); }
  else if (t('.theme')) { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} themeIcon(); }
  else if (t('.close') || e.target === sheet) sheet.close();
  else if (b = t('.linkbtn')) openLink(b.form, !b.parentNode.classList.contains('open'));
  else if (b = t('.drop')) { const f = b.closest('form'); attach(f, null); }
  if (!t('.cluster')) $$('.cluster.open').forEach(c => openFaces(c, false));
});

// ---- posting
const added = new WeakMap(), PIECE = 8e6;
function openLink(f, on, value = '') {
  const i = $('.url', f); i.parentNode.classList.toggle('open', on); i.inert = !on; i.value = value; $('.linkbtn', f).setAttribute('aria-expanded', on);
  if (on) i.focus();
}
const msg = (f, s, bad) => { const m = $('.msg', f); m.innerHTML = (s === ANON ? ic.anon : '') + esc(s); m.classList.toggle('bad', !!bad); };
function attach(f, a) {
  if (added.get(f)?.src) URL.revokeObjectURL(added.get(f).src);
  added.set(f, a); const g = $('.got', f); g.hidden = !a; openLink(f, false); $('input[type=file]', f).value = '';
  if (!a) return void (g.innerHTML = '');
  const pic = a.src ? (a.blob.type.startsWith('image') ? `<img src="${a.src}" alt="">` : `<video src="${a.src}" muted playsinline></video>`) : a.link.image ? `<img src="${esc(a.link.image)}" alt="">` : `<span class="noimg">${ic.link}</span>`;
  g.innerHTML = `${pic}<span><b>${a.src ? (a.blob.type.startsWith('image') ? 'Photo added' : 'Video added') : esc(a.link.site)}</b>${a.src ? '' : esc(a.link.title)}</span><button type="button" class="ghost drop" aria-label="Remove">${ic.x}</button>`;
}
async function addLink(f, url) {
  msg(f, 'Opening the link…');
  try { attach(f, { link: await api('unfurl?url=' + encodeURIComponent(url)) }); msg(f, ANON); return true; } catch (e) { msg(f, e.message, true); }
}
async function addFile(f, file) {
  const wait = [$('.main', f), $('input[type=file]', f)]; if (wait[0].disabled) return;
  msg(f, 'Getting it ready…'); wait.forEach(b => b.disabled = true);
  try {
    let blob;
    if (file.type.startsWith('image/')) {
      // Redrawing the photo shrinks it and drops the location and camera details stored inside.
      const im = await createImageBitmap(file).catch(() => { throw new Error('That photo didn’t open. Try a JPG or PNG.'); });
      const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = Object.assign(document.createElement('canvas'), { width: im.width * k, height: im.height * k });
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .8));
    } else {
      const v = document.createElement('video'), src = URL.createObjectURL(file); v.preload = 'metadata'; v.src = src;
      const len = await new Promise((r, no) => { v.onloadedmetadata = () => r(v.duration); v.onerror = () => no(new Error('That video didn’t open. Try an MP4.')); }).finally(() => URL.revokeObjectURL(src));
      if (len > 31) throw new Error('Videos can be up to 30 seconds. Trim it and try again.');
      blob = await (await import('/video.js')).prepare(file, len, p => msg(f, `Making it smaller, ${Math.round(p * 100)}%…`));
    }
    attach(f, { blob, src: URL.createObjectURL(blob) }); msg(f, ANON);
  } catch (e) { $('input[type=file]', f).value = ''; msg(f, e.message, true); } finally { wait.forEach(b => b.disabled = false); }
}
const findUrl = s => s.match(/https?:\/\/\S+/)?.[0];
document.addEventListener('paste', e => {
  const f = e.target.closest?.('.send'); if (!f) return;
  const file = [...e.clipboardData.files].find(x => /^(image|video)\//.test(x.type)); if (file) { e.preventDefault(); return addFile(f, file); }
  const s = e.clipboardData.getData('text').trim(), u = findUrl(s);
  if (u && u === s) { e.preventDefault(); addLink(f, u).then(ok => { if (!ok) openLink(f, true, u); }); }
});
document.addEventListener('keydown', e => {
  if (!e.target.matches?.('.url')) return;
  if (e.key === 'Enter') { e.preventDefault(); if (e.target.value.trim()) addLink(e.target.form, e.target.value.trim()); }
  if (e.key === 'Escape') { e.preventDefault(); const f = e.target.form; openLink(f, false); $('.linkbtn', f).focus(); }
});
document.addEventListener('change', e => { const f = e.target.closest('.send'); if (!f) return; if (e.target.type === 'file' && e.target.files[0]) addFile(f, e.target.files[0]); else if (e.target.matches('.url') && e.target.value.trim()) addLink(f, e.target.value.trim()); });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, b = $('.main', f);
  if (f.matches('.answer')) {
    const i = $('input', f), m = f.nextElementSibling; if (!i.value.trim()) return i.focus(); b.disabled = true;
    try { await api('reply', { post: f.dataset.id, text: i.value, me }); i.value = ''; m.className = 'msg'; m.textContent = 'Sent. It shows here after a quick check.'; } catch (x) { m.className = 'msg bad'; m.textContent = x.message; }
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
    // Sent in pieces, so a long video shows progress and fits the storage limits.
    if (a?.blob) for (let at = 0, n = 0; at < a.blob.size; at += PIECE, n++) {
      await api(`file/${id}/${n}?last=${+(at + PIECE >= a.blob.size)}`, null, { method: 'PUT', headers: { 'content-type': type }, body: a.blob.slice(at, at + PIECE) });
      if (a.blob.size > PIECE) msg(f, `Sending, ${Math.min(100, Math.round((at + PIECE) / a.blob.size * 100))}%. Keep this open…`);
    }
    store.set('sent', { ...store.get('sent', {}), [id]: -1 });
    attach(f, null);
    f.innerHTML = `<div class="thanks">${face(0)}<h2>Got it. Thank you.</h2><p>${f.dataset.q ? 'It’ll be in tomorrow’s feed' : 'It’ll be up'} after a quick check.</p></div>`;
  } catch (x) { msg(f, x.message, true); } finally { b.disabled = false; }
});

// Tells someone their own post is up, once when it appears and again whenever more people react.
async function mine() {
  const sent = store.get('sent', {}), ids = Object.keys(sent).slice(-30); if (!ids.length || D.from || D.one || D.list) return;
  const p = (await api('mine?ids=' + ids).catch(() => [])).filter(p => p.n > sent[p.id]).sort((a, b) => b.n - a.n)[0]; if (!p) return;
  store.set('sent', { ...sent, [p.id]: p.n });
  if (cur) return;
  $('main').insertAdjacentHTML('afterbegin', `<article class="post note yours" style="--c:#ffd84d"><div class="say"><p>${p.n ? `${p.n.toLocaleString('en-GB')} ${p.n === 1 ? 'person' : 'people'} smiled at yours.` : 'Your post is up.'}</p>${p.text ? `<span class="q">${esc(p.text)}</span>` : ''}</div><div class="acts"><a class="main" href="/p/${p.id}">See it</a></div></article>`);
  watchPosts(); marked = null; main.scrollTo(0, 0); scrollTo({ top: 0, behavior: 'instant' }); mark();
}
$$('.vid, .clip').forEach(b => seen.observe(b));
// The one-at-a-time view scrolls inside the page, so the browser cannot restore its place itself.
const spot = 'at ' + home + D.day, back = isOne() && performance.getEntriesByType('navigation')[0]?.type !== 'navigate' ? $$('.post').findIndex(p => p.dataset.id && p.dataset.id === sessionStorage.getItem(spot)) : -1;
addEventListener('pagehide', () => { try { sessionStorage.setItem(spot, posts()[cur].dataset.id ?? ''); } catch {} });
if (back > 0) cur = back;
setView(root.dataset.view); themeIcon(); watchPosts(); mine();

// New example every few seconds while the box is empty.
let example = 0;
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
  const boxes = $$('[data-spin]').filter(b => !b.value); if (!boxes.length || document.hidden) return;
  example = (example + 1) % EXAMPLES.length; boxes.forEach(b => b.classList.add('swap'));
  setTimeout(() => boxes.forEach(b => { b.placeholder = EXAMPLES[example]; b.classList.remove('swap'); }), 350);
}, 6000);
