import { SOURCES, find, isGood, isAnimal, country } from './find.js';
import { unfurl } from './unfurl.js';

const SIZE = 12, PER_SOURCE = 2, ANIMALS = 2, BATCH = 3;
const QUESTIONS = ['Who was kind to you this week?', 'What made you laugh today?', 'What’s something good on your street?', 'Who deserves a thank you?', 'What did you finally finish?', 'What’s the best thing you ate this week?', 'What did a stranger do for you?', 'What are you looking forward to?', 'What did you fix instead of throwing away?', 'Which song has cheered you up lately?', 'Who did you hear from after a long time?', 'What did a child say that stuck with you?', 'What’s growing near you?', 'What did you learn this week?'];
const today = (shift = 0) => new Date(Date.now() + shift * 864e5).toISOString().slice(0, 10);
const shift = (day, n) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);
const questionFor = day => Math.floor(Date.parse(day) / 864e5) % QUESTIONS.length;
const json = (d, status = 200) => Response.json(d, { status, headers: { 'cache-control': 'no-store' } });
const fail = (error, status = 400) => json({ error }, status);
const FILES = { 'image/jpeg': 10e6, 'video/mp4': 95e6, 'video/quicktime': 95e6, 'video/webm': 95e6 };

const FIELDS = `p.id, p.kind, p.source, p.url, p.embed, p.image, p.text, p.place, p.country, p.visitor, p.question,
  (SELECT COUNT(*) FROM reactions r WHERE r.post = p.id) n,
  (SELECT group_concat(face || ':' || c) FROM (SELECT face, COUNT(*) c FROM reactions r WHERE r.post = p.id GROUP BY face ORDER BY c DESC)) faces,
  (SELECT COUNT(*) FROM replies a WHERE a.post = p.id AND a.status = 'live') replies,
  (SELECT text FROM replies a WHERE a.post = p.id AND a.status = 'live' ORDER BY at LIMIT 1) reply`;
const shape = p => ({ ...p, faces: (p.faces ?? '').split(',').filter(Boolean).map(f => f.split(':').map(Number)), question: p.question == null ? null : QUESTIONS[p.question] });
const all = async (env, sql, ...args) => (await env.DB.prepare(sql).bind(...args).all()).results;

const edition = async (env, day) => (await all(env, `SELECT ${FIELDS} FROM editions e JOIN posts p ON p.id = e.post WHERE e.day = ? AND p.status = 'live' ORDER BY e.pos`, day)).map(shape);

async function gather(env, sources) {
  const fresh = (await find(sources)).filter(p => p.at > shift(today(), -14) && isGood(p.about, p.trust));
  if (!fresh.length) return;
  const known = new Set((await all(env, `SELECT id FROM posts WHERE id IN (${fresh.map(() => '?')})`, ...fresh.map(p => p.id))).map(r => r.id));
  const add = await Promise.all(fresh.filter(p => !known.has(p.id)).slice(0, 12).map(async p => {
    let image = p.media, embed = null;
    if (p.kind === 'video') {
      const ok = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(p.url)}`).then(r => r.ok, () => false);
      if (!ok) return null;
      image = `https://i.ytimg.com/vi/${p.media}/oar2.jpg`; embed = 'yt:' + p.media;
    } else image ||= (await unfurl(p.url).catch(() => null))?.image;
    if (!image) return null;
    return env.DB.prepare(`INSERT OR IGNORE INTO posts (id, kind, source, url, embed, image, text, country, animal, trust, status, at) VALUES (?,?,?,?,?,?,?,?,?,?,'live',?)`)
      .bind(p.id, p.kind, p.source, p.url, embed, image, p.text, country(p.about), +isAnimal(p.about, p.source), p.trust, p.at);
  }));
  const rows = add.filter(Boolean);
  if (rows.length) await env.DB.batch(rows);
}

// Fills the day up to SIZE. The first post is yesterday's favourite; nothing else ever repeats.
async function build(env, day) {
  const have = await all(env, `SELECT p.source, p.animal, p.visitor, e.pos FROM editions e JOIN posts p ON p.id = e.post WHERE e.day = ? AND p.status = 'live' ORDER BY e.pos`, day);
  let found = have.filter(p => !p.visitor).length;
  if (found >= SIZE) return;
  const add = [];
  if (!have.length) {
    const [top] = await all(env, `SELECT e.post FROM editions e JOIN posts p ON p.id = e.post AND p.status = 'live' JOIN reactions r ON r.post = e.post WHERE e.day = ?1 AND NOT EXISTS (SELECT 1 FROM editions b WHERE b.post = e.post AND b.day < ?1) GROUP BY e.post ORDER BY COUNT(*) DESC LIMIT 1`, shift(day, -1));
    if (top) { add.push([top.post, 0]); found++; }
  }
  const pool = await all(env, `SELECT id, source, animal, kind, trust, at FROM posts WHERE status = 'live' AND visitor = 0 AND at < ? AND at > ? AND id NOT IN (SELECT post FROM editions)`, shift(day, 1), shift(day, -14));
  const score = p => p.trust + (p.kind === 'video' ? 0.7 : 0) - (Date.parse(shift(day, 1)) - Date.parse(p.at)) / 864e5 * 0.35;
  pool.sort((a, b) => score(b) - score(a));
  const count = {}; let animals = 0, last = have.at(-1)?.source, pos = Math.max(0, ...have.map(p => p.pos));
  for (const p of have) { count[p.source] = (count[p.source] ?? 0) + 1; animals += p.animal; }
  while (found < SIZE) {
    const fits = p => (count[p.source] ?? 0) < PER_SOURCE && (!p.animal || animals < ANIMALS);
    let i = pool.findIndex(p => fits(p) && p.source !== last);
    if (i < 0) i = pool.findIndex(fits);
    if (i < 0) break;
    const [p] = pool.splice(i, 1);
    count[p.source] = (count[p.source] ?? 0) + 1; animals += p.animal; last = p.source; found++;
    add.push([p.id, ++pos]);
  }
  if (add.length) await env.DB.batch(add.map(([id, n]) => env.DB.prepare('INSERT OR IGNORE INTO editions VALUES (?,?,?)').bind(day, id, n)));
}

async function ready(env) {
  // First launch: once enough stories are in, fill a few past days too.
  const [{ past, live }] = await all(env, `SELECT (SELECT COUNT(*) FROM editions WHERE day < ?) past, (SELECT COUNT(*) FROM posts WHERE status = 'live') live`, today());
  if (!past && live >= 40) for (const d of [-3, -2, -1]) await build(env, today(d));
  await build(env, today());
}

async function page(req, env, url) {
  const [, kind, raw] = url.pathname.split('/'), key = decodeURIComponent(raw ?? '');
  let day = today(), posts, one, from = null;
  if (kind === 'from') {
    from = key;
    posts = (await all(env, `SELECT ${FIELDS} FROM posts p WHERE p.country = ? AND p.status = 'live' ORDER BY p.at DESC LIMIT 60`, key)).map(shape);
  } else {
    if (kind === 'd' && /^\d{4}-\d\d-\d\d$/.test(key) && key < day) day = key;
    posts = await edition(env, day);
    if (day === today() && !posts.length) { await ready(env); posts = await edition(env, day); }
    if (kind === 'p') {
      one = (await all(env, `SELECT ${FIELDS} FROM posts p WHERE p.id = ? AND p.status = 'live'`, key)).map(shape)[0];
      if (one) posts = [one, ...posts.filter(p => p.id !== one.id)];
    }
  }
  const [{ n: people }] = await all(env, 'SELECT COUNT(DISTINCT who) n FROM reactions WHERE day = ?', day);
  const data = { day, today: today(), from, one: one?.id ?? null, posts, people, question: day === today() && !from ? { n: questionFor(day), text: QUESTIONS[questionFor(day)] } : null };
  const res = await env.ASSETS.fetch(new Request(new URL('/', url)));
  const title = one ? one.text || 'Something good' : 'goodtoday', image = one?.image && one.kind !== 'clip' ? new URL(one.image, url).href : `${url.origin}/og.png`;
  const meta = { 'og:title': title, 'og:image': image, 'og:url': url.href, 'og:description': one ? `From ${one.visitor ? one.place || 'someone' : one.source} on goodtoday` : 'Good things that happened today. A short feed, new every day.' };
  const out = new HTMLRewriter()
    .on('title', { element: e => { e.setInnerContent(one ? `${title.slice(0, 70)} · goodtoday` : 'goodtoday'); } })
    .on('meta[property]', { element: e => { const v = meta[e.getAttribute('property')]; if (v) e.setAttribute('content', v); } })
    .on('#data', { element: e => { e.setInnerContent(JSON.stringify(data).replace(/</g, '\\u003c'), { html: true }); } })
    .transform(res);
  const h = new Headers(out.headers); h.set('cache-control', 'no-store'); h.delete('etag');
  return new Response(out.body, { status: kind === 'p' && !one ? 404 : 200, headers: h });
}

const id = () => crypto.randomUUID().replaceAll('-', '').slice(0, 20);
const text = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const same = async (a, b) => {
  const [x, y] = await Promise.all([a, b].map(s => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
  return crypto.subtle.timingSafeEqual(x, y);
};
const isApprover = (req, env) => env.APPROVE_KEY ? same(req.headers.get('x-key') ?? '', env.APPROVE_KEY) : false;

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
  async reply({ body, env }) {
    const t = text(body.text, 140);
    if (!t) return fail('Write something first.');
    const r = await env.DB.prepare(`INSERT INTO replies SELECT ?, id, ?, 'new', ? FROM posts WHERE id = ? AND status = 'live'`).bind(id(), t, new Date().toISOString(), body.post).run();
    return r.meta.changes ? json({ ok: true }) : fail('That post has gone.', 404);
  },
  async send({ body, env }) {
    const t = text(body.text, 280), place = text(body.place, 60), file = body.file ?? null;
    let link = null;
    if (body.link) { link = await unfurl(body.link).catch(() => null); if (!link) return fail('That link didn’t open. Check it and try again.'); }
    if (file && !(file in FILES)) return fail('Use a JPG photo or an MP4, MOV or WebM video.');
    if (!t && !link && !file) return fail('Write something, or add a link, photo or video.');
    const p = id(), q = Number.isInteger(body.question) && QUESTIONS[body.question] ? body.question : null;
    const kind = file ? (file.startsWith('image') ? 'photo' : 'clip') : link?.embed ? 'video' : link?.image ? 'photo' : link ? 'link' : 'note';
    await env.DB.prepare(`INSERT INTO posts (id, kind, source, url, embed, image, text, place, country, animal, status, visitor, question, at) VALUES (?,?,?,?,?,?,?,?,?,?,?,1,?,?)`)
      .bind(p, kind, link?.site ?? null, link?.url ?? null, file ? null : link?.embed ?? null, file ? `/media/${p}` : link?.image ?? null, t || link?.title || '', place, country(place), +isAnimal(t), file ? 'wait' : 'new', q, new Date().toISOString()).run();
    return json({ id: p });
  },
  async unfurl({ url }) {
    const u = await unfurl(url.searchParams.get('url')).catch(() => null);
    return u ? json(u) : fail('That link didn’t open. Check it and try again.');
  },
  async replies({ url, env }) {
    return json(await all(env, `SELECT text, at FROM replies WHERE post = ? AND status = 'live' ORDER BY at LIMIT 100`, url.searchParams.get('post')));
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
      posts: (await all(env, `SELECT * FROM posts WHERE status = 'new' ORDER BY at LIMIT 100`)).map(p => ({ ...p, question: p.question == null ? null : QUESTIONS[p.question] })),
      replies: await all(env, `SELECT a.*, p.text about FROM replies a JOIN posts p ON p.id = a.post WHERE a.status = 'new' ORDER BY a.at LIMIT 100`),
      live: await edition(env, today()),
    });
  },
  async decide({ req, body, env }) {
    if (!await isApprover(req, env)) return fail('Wrong key.', 401);
    const status = body.ok ? 'live' : 'no';
    if (body.type === 'reply') { await env.DB.prepare('UPDATE replies SET status = ? WHERE id = ?').bind(status, body.id).run(); return json({ ok: true }); }
    const [p] = await all(env, `UPDATE posts SET status = ? WHERE id = ? RETURNING *`, status, body.id);
    if (!p) return fail('That post has gone.', 404);
    if (!body.ok) { await env.DB.prepare('DELETE FROM editions WHERE post = ?').bind(p.id).run(); if (p.image?.startsWith('/media/')) await env.FILES.delete(p.id); await build(env, today()); }
    // Answers to the daily question run together the next day; everything else joins today, spread between found posts.
    else {
      const day = p.question == null ? today() : today(1);
      const [{ n }] = await all(env, 'SELECT COUNT(*) n FROM editions e JOIN posts p ON p.id = e.post WHERE day = ? AND visitor = 1', day);
      await env.DB.prepare('INSERT OR IGNORE INTO editions VALUES (?,?,?)').bind(day, p.id, 1.5 + n * 2).run();
    }
    return json({ ok: true });
  },
};
const POST = new Set(['react', 'reply', 'send', 'decide']);

async function putFile(req, env, key) {
  const [p] = await all(env, `SELECT kind FROM posts WHERE id = ? AND status = 'wait'`, key);
  const type = req.headers.get('content-type'), size = +req.headers.get('content-length');
  if (!p || !(type in FILES)) return fail('Upload not expected.', 404);
  if (!size || size > FILES[type]) return fail('That file is too big.', 413);
  await env.FILES.put(key, req.body, { httpMetadata: { contentType: type } });
  await env.DB.prepare(`UPDATE posts SET status = 'new' WHERE id = ?`).bind(key).run();
  return json({ ok: true });
}
async function getFile(req, env, key) {
  const [p] = await all(env, 'SELECT status FROM posts WHERE id = ?', key);
  if (p?.status !== 'live' && !await isApprover(req, env)) return new Response('Not found', { status: 404 });
  const f = await env.FILES.get(key, { range: req.headers });
  if (!f) return new Response('Not found', { status: 404 });
  const h = new Headers({ 'accept-ranges': 'bytes', 'x-content-type-options': 'nosniff', 'cache-control': 'private, max-age=3600' });
  f.writeHttpMetadata(h);
  const part = req.headers.has('range') && f.range;
  if (part) { const o = f.range.offset ?? f.size - f.range.suffix, l = f.range.length ?? f.size - o; h.set('content-range', `bytes ${o}-${o + l - 1}/${f.size}`); h.set('content-length', l); }
  return new Response(f.body, { status: part ? 206 : 200, headers: h });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), [, top, name, key] = url.pathname.split('/');
    if (top === 'media') return getFile(req, env, name);
    if (top !== 'api') return page(req, env, url);
    const write = req.method !== 'GET';
    if ((write || name === 'unfurl' || name === 'queue') && !(await env.LIMIT.limit({ key: req.headers.get('cf-connecting-ip') ?? 'local' })).success) return fail('Too many at once. Wait a minute.', 429);
    if (name === 'file' && req.method === 'PUT') return putFile(req, env, key);
    if (!Object.hasOwn(api, name) || POST.has(name) !== write) return fail('Not found.', 404);
    const body = write ? await req.json().catch(() => ({})) : null;
    return api[name]({ req, body, url, env });
  },
  // The free plan allows little work per run, so each run reads only a few sources; all of them take about an hour.
  async scheduled(event, env) {
    const runs = Math.ceil(SOURCES.length / BATCH), i = Math.floor(event.scheduledTime / 3e5) % runs;
    await gather(env, SOURCES.slice(i * BATCH, (i + 1) * BATCH));
    await ready(env);
    if (i === 0) await env.DB.prepare(`DELETE FROM posts WHERE status = 'wait' AND at < ?`).bind(shift(today(), -1)).run();
  },
};
