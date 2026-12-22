import { SOURCES, find, isGood, isAnimal, country } from './find.js';
import { unfurl } from './unfurl.js';
import { turn } from './turn.js';
import { judgeStories, judgeVisitor } from './editor.js';

const SIZE = 15, PER_SOURCE = 2, ANIMALS = 2, PICTURES = 5;
// Most sources are American, so no country may fill the day.
const HOME = Object.fromEntries(SOURCES.map(s => [s[0], s[3]])), land = p => p.country ?? HOME[p.source], most = c => c === 'United States' ? 5 : 3;
const QUESTIONS = ['Who was kind to you this week?', 'What made you laugh today?', 'What’s something good on your street?', 'Who deserves a thank you?', 'What did you finally finish?', 'What’s the best thing you ate this week?', 'What did a stranger do for you?', 'What are you looking forward to?', 'What did you fix instead of throwing away?', 'Which song has cheered you up lately?', 'Who did you hear from after a long time?', 'What did a child say that stuck with you?', 'What’s growing near you?', 'What did you learn this week?'];
const KEEP_AWAY = 3;
const today = (shift = 0) => new Date(Date.now() + shift * 864e5).toISOString().slice(0, 10);
const shift = (day, n) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);
const questionFor = day => Math.floor(Date.parse(day) / 864e5) % QUESTIONS.length;
const json = (d, status = 200) => Response.json(d, { status, headers: { 'cache-control': 'no-store' } });
const fail = (error, status = 400) => json({ error }, status);
const FILES = { 'image/jpeg': 4e6, 'video/mp4': 12e6, 'video/quicktime': 12e6, 'video/webm': 12e6 };
// The free plan stores 1 GB. Files still waiting for approval may only use part of it, so nobody can fill it with junk.
const ROOM = 900e6, WAITING = 200e6;
const used = async env => (await all(env, `SELECT COALESCE(SUM(size), 0) total, COALESCE(SUM(CASE WHEN status != 'live' THEN size END), 0) waiting FROM posts`))[0];

const FIELDS = `p.id, p.kind, p.source, p.url, p.embed, p.image, p.text, p.place, p.country, p.visitor, p.question,
  (SELECT COUNT(*) FROM reactions r WHERE r.post = p.id) n,
  (SELECT group_concat(face || ':' || c) FROM (SELECT face, COUNT(*) c FROM reactions r WHERE r.post = p.id GROUP BY face ORDER BY c DESC)) faces,
  (SELECT COUNT(*) FROM replies a WHERE a.post = p.id AND a.status = 'live') replies,
  (SELECT text FROM replies a WHERE a.post = p.id AND a.status = 'live' ORDER BY at LIMIT 1) reply`;
const shape = p => ({ ...p, turn: p.visitor ? null : turn(p.text), image: p.image?.replace(/\/vi\/([\w-]+)\/oar2\.jpg$/, '/vi_webp/$1/oar2.webp'), faces: (p.faces ?? '').split(',').filter(Boolean).map(f => f.split(':').map(Number)), question: p.question == null ? null : QUESTIONS[p.question] });
const all = async (env, sql, ...args) => (await env.DB.prepare(sql).bind(...args).all()).results;

const editionOf = (env, day) => env.DB.prepare(`SELECT ${FIELDS} FROM editions e JOIN posts p ON p.id = e.post WHERE e.day = ? AND p.status = 'live' ORDER BY e.pos`).bind(day);
const edition = async (env, day) => (await editionOf(env, day).all()).results.map(shape);

// Last week's most reacted-to posts, two per source at most; ties go to the ones that opened their day.
const bestOf = env => env.DB.prepare(`SELECT ${FIELDS} FROM editions e JOIN posts p ON p.id = e.post WHERE e.day >= ? AND e.day < ? AND p.status = 'live' AND p.image IS NOT NULL GROUP BY p.id ORDER BY n DESC, p.kind = 'video' DESC, MIN(e.pos), MAX(e.day) DESC LIMIT 60`).bind(today(-7), today());
function best(rows) {
  const count = {};
  return rows.filter(p => p.visitor || (count[p.source] = (count[p.source] ?? 0) + 1) <= PER_SOURCE).slice(0, 7).map(shape);
}

async function gather(env, sources) {
  const checks = [], now = new Date().toISOString();
  // Reddit costs money per read, so three times a day is enough.
  const recent = new Set((await all(env, `SELECT feed FROM checks WHERE feed LIKE 'reddit:%' AND ok > ?`, new Date(Date.now() - 288e5).toISOString())).map(c => c.feed));
  sources = sources.filter(s => !s[1].startsWith('reddit:') || env.MONID_KEY && !recent.has(s[1]));
  const found = await find(sources, (s, error) => checks.push(env.DB.prepare('INSERT INTO checks VALUES (?1,?2,?3,?4) ON CONFLICT DO UPDATE SET ok = COALESCE(?3, ok), error = ?4').bind(s[1], s[0], error ? null : now, error)), env.MONID_KEY);
  if (checks.length) await env.DB.batch(checks);
  let fresh = found.filter(p => p.at > shift(today(), -14));
  if (!fresh.length) return;
  const known = new Set((await all(env, `SELECT id FROM posts WHERE id IN (${fresh.map(() => '?')})`, ...fresh.map(p => p.id))).map(r => r.id));
  fresh = fresh.filter(p => !known.has(p.id) && isGood(p.about, p.trust));
  // Opening an article is the heaviest step, so one at a time. A random pick keeps one bad article from holding up the rest.
  const pick = fresh.sort(() => Math.random() - 0.5).slice(0, fresh[0]?.kind === 'photo' ? 1 : 6);
  const add = await Promise.all(pick.map(async p => {
    let image = p.media, embed = p.embed ?? null;
    if (!embed && p.kind === 'video') {
      const ok = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(p.url)}`).then(r => r.ok, () => false);
      if (!ok) return null;
      image = `https://i.ytimg.com/vi/${p.media}/oar2.jpg`; embed = 'yt:' + p.media;
    } else if (!embed) {
      // Many articles are written around a video; play that instead of showing only its picture.
      const a = await unfurl(p.url).catch(() => null); image ||= a?.image; embed = a?.embed ?? null;
      if (embed) p.kind = 'video';
    }
    // Some Reddit videos are missing the version with sound.
    if (embed?.startsWith('rd:') && !(await fetch(`https://v.redd.it/${embed.slice(3)}/HLSPlaylist.m3u8`).catch(() => null))?.ok) return null;
    if (!image) return null;
    return env.DB.prepare(`INSERT OR IGNORE INTO posts (id, kind, source, url, embed, image, text, country, animal, trust, status, at) SELECT ?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,'live',?11 WHERE NOT EXISTS (SELECT 1 FROM posts WHERE lower(text) = lower(?7))`)
      .bind(p.id, p.kind, p.source, p.url, embed, image, p.text, country(p.about) ?? p.home, +isAnimal(p.about, p.source), p.trust, p.at);
  }));
  const rows = add.filter(Boolean);
  if (rows.length) await env.DB.batch(rows);
}

// Fills the day up to SIZE. The first post is yesterday's favourite; nothing else ever repeats.
async function build(env, day) {
  const have = await all(env, `SELECT p.id, p.source, p.country, p.animal, p.kind, p.visitor, e.pos FROM editions e JOIN posts p ON p.id = e.post WHERE e.day = ? AND p.status = 'live' ORDER BY e.pos`, day);
  let found = have.filter(p => !p.visitor).length;
  if (found >= SIZE) return;
  const add = [];
  if (!have.length) {
    const [top] = await all(env, `SELECT e.post FROM editions e JOIN posts p ON p.id = e.post AND p.status = 'live' JOIN reactions r ON r.post = e.post WHERE e.day = ?1 AND NOT EXISTS (SELECT 1 FROM editions b WHERE b.post = e.post AND b.day < ?1) GROUP BY e.post ORDER BY COUNT(*) DESC LIMIT 1`, shift(day, -1));
    if (top) { add.push([top.post, 0]); found++; }
  }
  let pool = await all(env, `SELECT id, source, country, animal, kind, at, checked, score FROM posts WHERE status = 'live' AND visitor = 0 AND at < ? AND at > ? AND NOT EXISTS (SELECT 1 FROM editions e WHERE e.post = posts.id)`, shift(day, 1), shift(day, -14));
  // Stories the AI hasn't read are only used when the ones it passed can't fill the day, so the feed survives without it.
  const passed = pool.filter(p => p.checked); if (passed.length >= SIZE) pool = passed;
  const liked = p => p.score ?? 3;
  const score = p => liked(p) * 0.8 + (p.kind === 'video' ? 0.7 : 0) - (Date.parse(shift(day, 1)) - Date.parse(p.at)) / 864e5 * 0.25;
  pool.sort((a, b) => score(b) - score(a));
  const count = {}, lands = {}; let animals = 0, pictures = 0, last = have.at(-1)?.source, pos = Math.max(0, ...have.map(p => p.pos));
  const tally = p => { count[p.source] = (count[p.source] ?? 0) + 1; lands[land(p)] = (lands[land(p)] ?? 0) + 1; animals += p.animal; pictures += p.kind !== 'video'; };
  have.filter(p => !p.visitor).forEach(tally);
  while (found < SIZE) {
    const fits = p => (count[p.source] ?? 0) < PER_SOURCE && (!p.animal || animals < ANIMALS) && (p.kind === 'video' || pictures < PICTURES) && (!land(p) || (lands[land(p)] ?? 0) < most(land(p)));
    let i = -1;
    // The best stories have a week to find a place, others a few days. Older or duller ones only fill a day those can't.
    for (const ok of [p => p.at >= shift(day, liked(p) > 3 ? -8 : -4) && liked(p) > 2 && fits(p), p => liked(p) > 2 && fits(p), fits]) {
      // Each day opens on a video.
      if (i < 0 && !found) i = pool.findIndex(p => ok(p) && p.kind === 'video');
      // Every other post goes to a country the day doesn't have yet, if a good one is waiting.
      if (i < 0 && found % 2) i = pool.findIndex(p => ok(p) && liked(p) > 3 && land(p) && !lands[land(p)]);
      if (i < 0) i = pool.findIndex(p => ok(p) && p.source !== last);
      if (i < 0) i = pool.findIndex(ok);
    }
    if (i < 0) break;
    const [p] = pool.splice(i, 1);
    tally(p); last = p.source; found++;
    add.push([p.id, ++pos]);
  }
  if (add.length) await env.DB.batch(add.map(([id, n]) => env.DB.prepare('INSERT OR IGNORE INTO editions VALUES (?,?,?)').bind(day, id, n)));
}

async function ready(env) {
  // First launch: once enough stories are in, fill a few past days too.
  const [{ past, enough }] = await all(env, `SELECT EXISTS (SELECT 1 FROM editions WHERE day < ?) past, EXISTS (SELECT 1 FROM posts WHERE status = 'live' LIMIT 1 OFFSET 39) enough`, today());
  if (!past && enough) for (const d of [-3, -2, -1]) await build(env, today(d));
  await build(env, today());
}

// Browsers keep scripts and styles for a year, so each release needs its own address for them.
const stamp = (env, url) => new HTMLRewriter().on('[data-v]', { element: e => {
  const a = e.hasAttribute('src') ? 'src' : 'href';
  e.setAttribute(a, `${e.getAttribute(a)}?v=${url.hostname === 'localhost' ? Date.now() : env.VERSION.id}`); e.removeAttribute('data-v');
} });

// Everyone gets the same page, so its contents are kept near each visitor for ten minutes. Anything older than
// ten seconds is still shown at once, and replaced in the background for the next visit.
// The key has the release in it, so a new page never gets contents shaped for the old one.
const spot = (env, url, path = url.pathname) => `${url.origin}/kept/${env.VERSION.id}/${today()}${path}`;
async function contents(env, url, ctx) {
  const key = spot(env, url), hit = await caches.default.match(key);
  const fresh = async () => { const d = await load(env, url); await caches.default.put(key, Response.json(d, { headers: { 'cache-control': 'public, max-age=600', 'x-at': Date.now() } })); return d; };
  if (!hit) return fresh();
  if (Date.now() - hit.headers.get('x-at') > 1e4) ctx.waitUntil(fresh());
  return hit.json();
}
async function page(req, env, url, ctx) {
  const { data, one, kind } = await contents(env, url, ctx);
  const res = await env.ASSETS.fetch(new Request(new URL('/', url)));
  // Link previews are wide, so use YouTube's wide picture rather than cropping the tall one. Browsers send
  // sec-fetch-mode and never show the preview, so only the sites that do wait for this check.
  const yt = one?.embed?.match(/^y[tw]:(.+)/)?.[1], wide = yt && !req.headers.has('sec-fetch-mode') && await fetch(`https://i.ytimg.com/vi/${yt}/maxresdefault.jpg`, { method: 'HEAD' }).then(r => r.ok, () => false);
  const title = one ? one.text || 'Something good' : NAMES[data.list] ?? 'goodtoday', image = yt ? `https://i.ytimg.com/vi/${yt}/${wide ? 'maxres' : 'hq'}default.jpg` : one?.image && one.kind !== 'clip' ? new URL(one.image, url).href : `${url.origin}/og.png?v=2`;
  const meta = { 'og:title': title, 'og:image': image, 'og:url': url.href, 'og:description': one ? `From ${one.visitor ? one.place || 'someone' : one.source} on goodtoday` : 'Good things that happened today. A short feed, new every day.' };
  const first = data.posts[0];
  const out = stamp(env, url)
    .on('title', { element: e => { e.setInnerContent(title === 'goodtoday' ? title : `${title.slice(0, 70)} · goodtoday`); } })
    .on('meta[property]', { element: e => { const c = meta[e.getAttribute('property')]; if (c) e.setAttribute('content', c); } })
    .on('#first', { element: e => { if (first?.image && first.kind !== 'clip') e.setAttribute('href', first.image); else e.remove(); } })
    .on('#data', { element: e => { e.setInnerContent(JSON.stringify(data).replace(/</g, '\\u003c'), { html: true }); } })
    .transform(res);
  const h = new Headers(out.headers); h.set('cache-control', 'private, no-cache'); h.delete('etag');
  return new Response(out.body, { status: kind === 'p' && !one ? 404 : 200, headers: h });
}
const NAMES = { week: 'Best of the week', saved: 'Saved' };
async function load(env, url) {
  const [, kind, raw] = url.pathname.split('/'), key = decodeURIComponent(raw ?? '');
  const list = kind in NAMES ? kind : null, from = kind === 'from' ? key : null, day = kind === 'd' && /^\d{4}-\d\d-\d\d$/.test(key) && key < today() ? key : today();
  // One trip to the database, which may be on another continent.
  const [top, main, [{ n: people }], single] = (await env.DB.batch([
    bestOf(env),
    from ? env.DB.prepare(`SELECT ${FIELDS} FROM posts p WHERE p.country = ? AND p.status = 'live' ORDER BY p.at DESC LIMIT 60`).bind(from) : editionOf(env, day),
    env.DB.prepare('SELECT COUNT(DISTINCT who) n FROM reactions WHERE day = ?').bind(day),
    env.DB.prepare(`SELECT ${FIELDS} FROM posts p WHERE p.id = ? AND p.status = 'live'`).bind(kind === 'p' ? key : ''),
  ])).map(r => r.results);
  const week = best(top), one = single.map(shape)[0];
  // Saved posts are remembered on each person's own device, so the page asks for them itself.
  let posts = list ? (list === 'week' ? week : []) : main.map(shape);
  if (!list && !from && day === today() && !posts.length) { await ready(env); posts = await edition(env, day); }
  if (one) posts = [one, ...posts.filter(p => p.id !== one.id)];
  return { one, kind, data: { day, today: today(), from, list, week: week.filter(p => p.kind !== 'clip').slice(0, 3).map(p => p.image), one: one?.id ?? null, posts, people, question: day === today() && !from && !list ? { n: questionFor(day), text: QUESTIONS[questionFor(day)] } : null } };
}

const id = () => crypto.randomUUID().replaceAll('-', '').slice(0, 20);
const text = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const same = async (a, b) => {
  const [x, y] = await Promise.all([a, b].map(s => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
  return crypto.subtle.timingSafeEqual(x, y);
};
const code = async (me, post) => /^[\w-]{16,40}$/.test(me ?? '') ? [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${me} ${post}`)))].slice(0, 10).map(b => b.toString(16).padStart(2, '0')).join('') : null;
const isApprover = (req, env) => env.APPROVE_KEY ? same(req.headers.get('x-key') ?? '', env.APPROVE_KEY) : false;

// ---- the AI's checks
const STATUS = { yes: 'live', no: 'no', repeat: 'no', unsure: 'new' };
const aiAnswered = (env, error = null) => env.DB.prepare(`INSERT INTO checks VALUES ('ai', 'AI', ?1, ?2) ON CONFLICT DO UPDATE SET ok = COALESCE(?1, ok), error = ?2`).bind(error ? null : new Date().toISOString(), error).run();
async function reviewStories(env) {
  const todo = await all(env, `SELECT id, source, text, trust FROM posts p WHERE visitor = 0 AND checked = 0 AND status = 'live' AND at > ? ORDER BY (SELECT MAX(day) FROM editions e WHERE e.post = p.id) DESC, at LIMIT 12`, today(-15));
  if (!todo.length) return;
  const recent = (await all(env, `SELECT text FROM posts WHERE visitor = 0 AND checked = 1 AND status = 'live' ORDER BY at DESC LIMIT 60`)).map(p => p.text);
  const got = await judgeStories(env, todo, recent), sql = [];
  got.forEach((g, i) => {
    if (!g) return;
    sql.push(env.DB.prepare('UPDATE posts SET status = ?, checked = 1, why = ?, score = ? WHERE id = ?').bind(STATUS[g.verdict], g.verdict === 'yes' ? null : g.why, g.score ?? null, todo[i].id));
    if (g.verdict !== 'yes') sql.push(env.DB.prepare('DELETE FROM editions WHERE post = ?').bind(todo[i].id));
  });
  if (sql.length) await env.DB.batch(sql);
}
// Pages behind other links can change after the check, so those wait for a person.
const KNOWN = new Set(['youtube.com', 'youtu.be', 'tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com', 'instagram.com', 'x.com', 'twitter.com', ...SOURCES.filter(s => s[1].startsWith('http')).map(s => bare(s[1]))]);
function bare(url) { return new URL(url).hostname.replace(/^(www|m|mobile)\./, ''); }
async function photoOf(env, p) {
  const buf = p.image.startsWith('/media/') ? await env.FILES.get(`${p.id}/0`, 'arrayBuffer') : await fetch(p.image, { signal: AbortSignal.timeout(8000) }).then(r => r.ok ? r.arrayBuffer() : null);
  if (!buf || buf.byteLength > 3e6) throw new Error('photo too big or missing');
  const b = new Uint8Array(buf), type = b[0] === 0x89 ? 'png' : b[0] === 0x52 ? 'webp' : 'jpeg';
  return `data:image/${type};base64,${b.toBase64()}`;
}
async function reviewPost(env, id) {
  const [p] = await all(env, `SELECT * FROM posts WHERE id = ? AND status = 'new' AND checked = 0`, id); if (!p) return;
  const link = p.url ? await unfurl(p.url).catch(() => null) : null;
  const g = await judgeVisitor(env, { text: p.text, about: p.question == null ? null : QUESTIONS[p.question], place: p.place, link: p.url && `${bare(p.url)}: ${link?.title ?? ''}`, photo: p.image && p.kind !== 'clip' ? await photoOf(env, p) : null });
  if (!g) return;
  if (g.verdict === 'yes' && (p.kind === 'clip' || p.url && !KNOWN.has(bare(p.url)))) { g.verdict = 'unsure'; g.why = p.kind === 'clip' ? 'a video, which the AI can’t watch' : 'a link to a site it doesn’t know'; }
  await env.DB.prepare(`UPDATE posts SET status = ?, checked = 1, why = ? WHERE id = ? AND status = 'new'`).bind(STATUS[g.verdict], g.verdict === 'yes' ? null : g.why, id).run();
  if (g.verdict === 'yes') await publish(env, p);
}
async function reviewReply(env, id) {
  const [a] = await all(env, `SELECT a.text, p.text about FROM replies a JOIN posts p ON p.id = a.post WHERE a.id = ? AND a.status = 'new' AND a.checked = 0`, id); if (!a) return;
  const g = await judgeVisitor(env, a); if (!g) return;
  await env.DB.prepare(`UPDATE replies SET status = ?, checked = 1, why = ? WHERE id = ? AND status = 'new'`).bind(STATUS[g.verdict], g.verdict === 'yes' ? null : g.why, id).run();
}
// Anything the AI couldn't answer for stays waiting; the timed job asks again.
const attempt = (env, job) => job.then(() => aiAnswered(env), e => aiAnswered(env, String(e.message).slice(0, 120)));
async function reviewWaiting(env) {
  const [w] = await all(env, `SELECT * FROM (SELECT id, 'post' type, at FROM posts WHERE status = 'new' AND checked = 0 UNION ALL SELECT id, 'reply', at FROM replies WHERE status = 'new' AND checked = 0) WHERE at < ? AND at > ? ORDER BY RANDOM() LIMIT 1`, new Date(Date.now() - 12e4).toISOString(), today(-2));
  if (w) await attempt(env, w.type === 'post' ? reviewPost(env, w.id) : reviewReply(env, w.id));
}
// Answers to the daily question run together the next day; everything else joins today, spread between found posts.
async function publish(env, p) {
  if (!p.visitor) return;
  const day = p.question == null ? today() : today(1);
  const [{ n }] = await all(env, 'SELECT COUNT(*) n FROM editions e JOIN posts p ON p.id = e.post WHERE day = ? AND visitor = 1', day);
  await env.DB.prepare('INSERT OR IGNORE INTO editions VALUES (?,?,?)').bind(day, p.id, 1.5 + n * 2).run();
}

const api = {
  async react({ body, env }) {
    const { post, face, me } = body;
    if (!/^[\w-]{16,40}$/.test(me ?? '')) return fail('Reload the page and try again.');
    if (face === null) await env.DB.prepare('DELETE FROM reactions WHERE post = ? AND who = ?').bind(post, me).run();
    else if ([0, 1, 2, 3].includes(face)) await env.DB.prepare(`INSERT INTO reactions SELECT id, ?2, ?3, ?4 FROM posts WHERE id = ?1 AND status = 'live' ON CONFLICT DO UPDATE SET face = ?3`).bind(post, me, face, today()).run();
    else return fail('Unknown reaction.');
    const rows = await all(env, 'SELECT face, COUNT(*) c FROM reactions WHERE post = ? GROUP BY face ORDER BY c DESC', post);
    return json({ faces: rows.map(r => [r.face, r.c]), n: rows.reduce((s, r) => s + r.c, 0) });
  },
  async reply({ body, env, ctx }) {
    const t = text(body.text, 140);
    if (!t) return fail('Write something first.');
    const a = id(), r = await env.DB.prepare(`INSERT INTO replies (id, post, text, status, at, who) SELECT ?, id, ?, 'new', ?, ? FROM posts WHERE id = ? AND status = 'live'`).bind(a, t, new Date().toISOString(), await code(body.me, body.post), body.post).run();
    if (r.meta.changes) ctx.waitUntil(attempt(env, reviewReply(env, a)));
    return r.meta.changes ? json({ ok: true }) : fail('That post has gone.', 404);
  },
  async send({ body, env, ctx }) {
    const t = text(body.text, 280), place = text(body.place, 60), file = body.file ?? null;
    let link = null;
    if (body.link) { link = await unfurl(body.link).catch(() => null); if (!link) return fail('That link didn’t open. Check it and try again.'); }
    if (file && !(file in FILES)) return fail('Use a JPG photo or an MP4, MOV or WebM video.');
    if (file) { const u = await used(env); if (u.total > ROOM || u.waiting > WAITING) return fail('There’s no room for more files right now. Add a link instead.', 507); }
    if (!t && !link && !file) return fail('Write something, or add a link, photo or video.');
    const p = id();
    // TikTok and Instagram picture addresses stop working after a few days, so keep a copy.
    if (!file && link?.image && /^https:\/\/(www\.)?(tiktok|instagram)\.com|^https:\/\/\w+\.tiktok\.com/.test(link.url)) {
      const r = await fetch(link.image).catch(() => null), type = r?.headers.get('content-type') ?? '';
      const pic = r?.ok && /^image\/(jpeg|png|webp)$/.test(type) ? await r.arrayBuffer() : null;
      if (pic && pic.byteLength < 5e6) { await keep(env, p, type, pic); link.image = `/media/${p}`; } else link.image = null;
    }
    const q = Number.isInteger(body.question) && QUESTIONS[body.question] ? body.question : null;
    const kind = file ? (file.startsWith('image') ? 'photo' : 'clip') : link?.embed ? 'video' : link?.image ? 'photo' : link ? 'link' : 'note';
    await env.DB.prepare(`INSERT INTO posts (id, kind, source, url, embed, image, text, place, country, animal, status, visitor, question, at) VALUES (?,?,?,?,?,?,?,?,?,?,?,1,?,?)`)
      .bind(p, kind, link?.site ?? null, link?.url ?? null, file ? null : link?.embed ?? null, file ? `/media/${p}` : link?.image ?? null, t || link?.title || '', place, country(place), +isAnimal(t), file ? 'wait' : 'new', q, new Date().toISOString()).run();
    if (!file) ctx.waitUntil(attempt(env, reviewPost(env, p)));
    return json({ id: p });
  },
  async unfurl({ url }) {
    const u = await unfurl(url.searchParams.get('url')).catch(() => null);
    return u ? json({ ...u, html: undefined }) : fail('That link didn’t open. Check it and try again.');
  },
  async replies({ req, url, env }) {
    const post = url.searchParams.get('post'), you = await code(req.headers.get('x-me'), post), people = [];
    const rows = await all(env, `SELECT id, text, who FROM replies WHERE post = ? AND status = 'live' ORDER BY at LIMIT 100`, post);
    return json(rows.map(r => { const w = r.who ?? r.id; if (!people.includes(w)) people.push(w); return { text: r.text, person: people.indexOf(w), you: w === you }; }));
  },
  async saved({ url, env }) {
    const ids = (url.searchParams.get('ids') ?? '').split(',').slice(0, 300), rows = await all(env, `SELECT ${FIELDS} FROM posts p WHERE p.status = 'live' AND p.id IN (SELECT value FROM json_each(?))`, JSON.stringify(ids));
    return json(rows.map(shape).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)));
  },
  // Other sites' pictures can't be drawn into a share picture, so they pass through here.
  async pic({ url, env }) {
    const [p] = await all(env, `SELECT image FROM posts WHERE id = ? AND status = 'live' AND image LIKE 'https:%'`, url.searchParams.get('post') ?? '');
    const r = p && await fetch(p.image, { signal: AbortSignal.timeout(8000) }).catch(() => null), type = r?.headers.get('content-type') ?? '';
    if (!r?.ok || !/^image\/(jpeg|png|webp|avif)/.test(type)) return fail('No picture.', 404);
    return new Response(r.body, { headers: { 'content-type': type, 'cache-control': 'public, max-age=86400', 'x-content-type-options': 'nosniff' } });
  },
  async mine({ url, env }) {
    const ids = (url.searchParams.get('ids') ?? '').split(',').slice(0, 30);
    return json(await all(env, `SELECT id, text, (SELECT COUNT(*) FROM reactions r WHERE r.post = posts.id) n FROM posts WHERE status = 'live' AND visitor = 1 AND EXISTS (SELECT 1 FROM editions e WHERE e.post = posts.id AND e.day <= ?) AND id IN (${ids.map(() => '?')})`, today(), ...ids));
  },
  async days({ env }) {
    return json(await all(env, `SELECT e.day, COUNT(*) n, (SELECT p.image FROM editions f JOIN posts p ON p.id = f.post WHERE f.day = e.day AND p.image IS NOT NULL AND p.status = 'live' ORDER BY f.pos LIMIT 1) image FROM editions e WHERE e.day <= ? GROUP BY e.day ORDER BY e.day DESC LIMIT 60`, today()));
  },
  async queue({ req, env }) {
    if (!await isApprover(req, env)) return fail('Wrong key.', 401);
    return json({
      posts: (await all(env, `SELECT * FROM posts WHERE status = 'new' AND (visitor = 1 OR at > ?) ORDER BY visitor DESC, at LIMIT 100`, today(-4))).map(p => ({ ...p, question: p.question == null ? null : QUESTIONS[p.question] })),
      replies: await all(env, `SELECT a.*, p.text about FROM replies a JOIN posts p ON p.id = a.post WHERE a.status = 'new' ORDER BY a.at LIMIT 100`),
      away: await all(env, `SELECT id, 'post' type, text, COALESCE(source, place) who, why, at FROM posts WHERE status = 'no' AND why IS NOT NULL AND at > ?1 UNION ALL SELECT id, 'reply', text, 'reply', why, at FROM replies WHERE status = 'no' AND why IS NOT NULL AND at > ?1 ORDER BY at DESC LIMIT 60`, today(-KEEP_AWAY)),
      ai: (await all(env, `SELECT ok, error FROM checks WHERE feed = 'ai'`))[0] ?? null,
      live: await edition(env, today()),
      used: (await used(env)).total, room: ROOM, sources: SOURCES.length, silent: await all(env, `SELECT name, ok, error FROM checks WHERE feed != 'ai' AND error IS NOT NULL AND (ok IS NULL OR ok < ?) ORDER BY name`, new Date(Date.now() - 864e5).toISOString()),
    });
  },
  async decide({ req, body, env }) {
    if (!await isApprover(req, env)) return fail('Wrong key.', 401);
    const status = body.ok ? 'live' : 'no';
    if (body.type === 'reply') { await env.DB.prepare('UPDATE replies SET status = ?, checked = 1, why = NULL WHERE id = ?').bind(status, body.id).run(); return json({ ok: true }); }
    const [p] = await all(env, `UPDATE posts SET status = ?, checked = 1, why = NULL WHERE id = ? RETURNING *`, status, body.id);
    if (!p) return fail('That post has gone.', 404);
    if (!body.ok) { await env.DB.prepare('DELETE FROM editions WHERE post = ?').bind(p.id).run(); if (p.image?.startsWith('/media/')) { await drop(env, p.id); await env.DB.prepare('UPDATE posts SET size = 0 WHERE id = ?').bind(p.id).run(); } await build(env, today()); }
    else await publish(env, p);
    return json({ ok: true });
  },
};
const POST = new Set(['react', 'reply', 'send', 'decide']);

// Uploads are kept in pieces: <id>/<n>, with <id> holding the type and full size.
const PIECE = 8e6;
const keep = async (env, key, type, buf) => { await env.FILES.put(`${key}/0`, buf); await env.FILES.put(key, JSON.stringify({ type, size: buf.byteLength })); };
// Two pieces hold the largest file allowed.
const drop = (env, key) => Promise.all([key, `${key}/0`, `${key}/1`].map(k => env.FILES.delete(k)));
async function putFile(req, env, ctx, key, n, last) {
  const [p] = await all(env, `SELECT kind FROM posts WHERE id = ? AND status = 'wait'`, key);
  const type = req.headers.get('content-type'), size = +req.headers.get('content-length');
  if (!p || !(type in FILES) || !Number.isInteger(n) || n < 0) return fail('Upload not expected.', 404);
  if (!size || size > PIECE || !last && size !== PIECE || n * PIECE + size > FILES[type]) return fail('That file is too big.', 413);
  await env.FILES.put(`${key}/${n}`, req.body);
  if (last) await env.FILES.put(key, JSON.stringify({ type, size: n * PIECE + size }));
  await env.DB.prepare(`UPDATE posts SET size = MAX(size, ?), status = ? WHERE id = ?`).bind(n * PIECE + size, last ? 'new' : 'wait', key).run();
  if (last) ctx.waitUntil(attempt(env, reviewPost(env, key)));
  return json({ ok: true });
}
async function getFile(req, env, key) {
  const [p] = await all(env, 'SELECT status FROM posts WHERE id = ?', key);
  if (p?.status !== 'live' && !await isApprover(req, env)) return new Response('Not found', { status: 404 });
  const m = await env.FILES.get(key, { type: 'json', cacheTtl: 3600 });
  if (!m) return new Response('Not found', { status: 404 });
  const h = new Headers({ 'content-type': m.type, 'accept-ranges': 'bytes', 'x-content-type-options': 'nosniff', 'cache-control': 'private, max-age=3600' });
  const piece = (n, type) => env.FILES.get(`${key}/${n}`, { type, cacheTtl: 3600 });
  const range = req.headers.get('range')?.match(/^bytes=(\d*)-(\d*)$/);
  if (!range || !range[1] && !range[2]) {
    h.set('content-length', m.size);
    const { readable, writable } = new FixedLengthStream(m.size);
    (async () => { for (let n = 0; n * PIECE < m.size; n++) await (await piece(n, 'stream')).pipeTo(writable, { preventClose: true }); await writable.close(); })().catch(() => {});
    return new Response(readable, { headers: h });
  }
  // A range answer may be shorter than asked, so one piece is enough; the player asks again for the rest.
  const from = range[1] ? +range[1] : Math.max(0, m.size - range[2]), n = Math.floor(from / PIECE), base = n * PIECE;
  if (from >= m.size) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${m.size}` } });
  const to = Math.min(range[1] && range[2] ? +range[2] : m.size - 1, base + PIECE - 1, m.size - 1);
  h.set('content-range', `bytes ${from}-${to}/${m.size}`);
  return new Response((await piece(n, 'arrayBuffer')).slice(from - base, to - base + 1), { status: 206, headers: h });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), [, top, name, key] = url.pathname.split('/');
    if (top === 'media') return getFile(req, env, name);
    if (top === 'approve') return stamp(env, url).transform(await env.ASSETS.fetch(req));
    if (top !== 'api') return page(req, env, url, ctx);
    const write = req.method !== 'GET';
    if ((write || name === 'unfurl' || name === 'queue' || name === 'pic') && !(await env.LIMIT.limit({ key: req.headers.get('cf-connecting-ip') ?? 'local' })).success) return fail('Too many at once. Wait a minute.', 429);
    if (name === 'file' && req.method === 'PUT') return putFile(req, env, ctx, key, +url.pathname.split('/')[4], url.searchParams.get('last') === '1');
    if (!Object.hasOwn(api, name) || POST.has(name) !== write) return fail('Not found.', 404);
    const body = write ? await req.json().catch(() => ({})) : null;
    const res = await api[name]({ req, body, url, env, ctx });
    // The person who just reacted, or approved a post, should find it there on their next visit.
    if (write && res.ok) ctx.waitUntil(Promise.all(['/', `/p/${body.post ?? body.id}`].map(p => caches.default.delete(spot(env, url, p)))));
    return res;
  },
  // The free plan allows 10 ms of computing per run, so each minute does one small job. All sources take about three hours.
  async scheduled(event, env) {
    const minute = Math.floor(event.scheduledTime / 6e4), job = minute % 5;
    if (job < 2) return gather(env, [SOURCES[(Math.floor(minute / 5) * 2 + job) % SOURCES.length]]);
    if (job === 2) return attempt(env, reviewStories(env));
    if (job === 3) return reviewWaiting(env);
    if (minute % 1440 !== 4) return ready(env);
    // Once a day: uploads never finished, files the AI turned away that nobody asked back, and old refused stories.
    for (const p of await all(env, `DELETE FROM posts WHERE status = 'wait' AND at < ? RETURNING id`, today(-1))) await drop(env, p.id);
    for (const p of await all(env, `UPDATE posts SET size = 0 WHERE status = 'no' AND size > 0 AND at < ? RETURNING id`, today(-KEEP_AWAY))) await drop(env, p.id);
    await env.DB.prepare(`DELETE FROM posts WHERE status IN ('no', 'new') AND visitor = 0 AND at < ?`).bind(today(-30)).run();
  },
};
