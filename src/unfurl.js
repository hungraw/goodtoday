const get = (u, opt = {}) => fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; good news feed link preview)', 'accept-language': 'en' }, signal: AbortSignal.timeout(10000), ...opt });
const ent = s => s?.replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&quot;/g, '"').replace(/&(apos|rsquo);/g, '’').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
const web = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };

const words = s => new Set(s.toLowerCase().match(/\p{L}{4,}/gu)?.map(w => w.replace(/s$/, '')));

// The first video an article embeds, as yt:/yw: (YouTube, tall or wide), ig: (Instagram reel) or tt: (TikTok).
export async function videoIn(html = '', title = '') {
  const v = html.match(/<iframe[^>]+(?:src|data-src)=["'](?:https?:)?\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/)?.[1];
  if (v) {
    const r = await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/shorts/' + v)}`), o = r.ok ? await r.json() : null;
    if (o) return (o.height > o.width ? 'yt:' : 'yw:') + v;
  }
  const ig = html.match(/data-instgrm-permalink=["']https:\/\/www\.instagram\.com\/reel\/([\w-]+)/)?.[1];
  const tt = html.match(/https:\/\/www\.tiktok\.com\/@[\w.]+\/video\/(\d+)/)?.[1];
  if (ig || tt) return ig ? 'ig:' + ig : 'tt:' + tt;
  // Some only link to their video. Links also point at loosely related clips, so its title must match the headline.
  const about = words(title), links = new Set([...html.matchAll(/href=["']https?:\/\/(?:(?:www|m)\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/g)].map(m => m[1]));
  for (const l of [...links].slice(0, 3)) {
    const r = await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/shorts/' + l)}`), o = r.ok ? await r.json() : null;
    if (o && [...words(o.title)].filter(w => about.has(w)).length > 1) return (o.height > o.width ? 'yt:' : 'yw:') + l;
  }
  return null;
}

async function head(res) {
  const r = res.body.getReader(), d = new TextDecoder(); let s = '';
  while (s.length < 700000) { const { done, value } = await r.read(); if (done) break; s += d.decode(value, { stream: true }); }
  r.cancel().catch(() => {});
  return s;
}

// Turns a pasted link into { url, site, title, image, embed }. embed is set when the video can play in the feed.
export async function unfurl(input) {
  const raw = String(input ?? '').trim(), href = web(/^https?:/i.test(raw) ? raw : 'https://' + raw);
  if (!href || !new URL(href).hostname.includes('.')) return null;
  const u = new URL(href), host = u.hostname.replace(/^(www|m|mobile)\./, '');
  const yt = host === 'youtu.be' ? u.pathname.slice(1) : host === 'youtube.com' ? u.searchParams.get('v') ?? u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]+)/)?.[1] : null;
  if (yt && /^[\w-]{11}$/.test(yt)) {
    const short = u.pathname.startsWith('/shorts/');
    const r = await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + yt)}`);
    if (!r.ok) return null;
    const o = await r.json();
    return { url: short ? `https://www.youtube.com/shorts/${yt}` : `https://www.youtube.com/watch?v=${yt}`, site: o.author_name, title: o.title, image: `https://i.ytimg.com/vi/${yt}/${short ? 'oar2' : 'hqdefault'}.jpg`, embed: (short ? 'yt:' : 'yw:') + yt };
  }
  if (host.endsWith('tiktok.com')) {
    const r = await get(`https://www.tiktok.com/oembed?url=${encodeURIComponent(href)}`);
    if (!r.ok) return null;
    // The official preview often leaves out the picture and name; the video's own page has both.
    const o = await r.json(), h = await get(href).then(p => p.text(), () => ''), f = k => { try { return JSON.parse(h.match(new RegExp(`"${k}":("[^"]+")`))?.[1] ?? 'null'); } catch { return null; } };
    const v = o.embed_product_id ?? o.html?.match(/data-video-id="(\d+)"/)?.[1];
    return { url: href.split('?')[0], site: o.author_name || f('nickname') || 'TikTok', title: o.title || f('desc') || '', image: web(o.thumbnail_url ?? f('cover')), embed: /^\d+$/.test(v) ? 'tt:' + v : null };
  }
  if (host === 'x.com' || host === 'twitter.com') {
    const r = await get(`https://publish.twitter.com/oembed?omit_script=1&dnt=1&url=${encodeURIComponent(href)}`);
    if (!r.ok) return null;
    const o = await r.json();
    return { url: href.split('?')[0], site: o.author_name, title: ent((o.html?.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '').replace(/<[^>]+>/g, ' ').replace(/(https?:\/\/t\.co|pic\.\w+\.com)\/\w+/g, '').replace(/\s+/g, ' ')), image: null, embed: null };
  }
  const r = await get(href);
  if (!r.ok || !/html/.test(r.headers.get('content-type') ?? '')) return { url: href, site: host, title: '', image: null, embed: null };
  const html = await head(r), h = html.slice(0, html.indexOf('</head>') + 1 || 400000), m = k => ent(h.match(new RegExp(`<meta[^>]*(?:property|name)=["']${k}["'][^>]*content=(["'])([\\s\\S]*?)\\1`, 'i'))?.[2] ?? h.match(new RegExp(`<meta[^>]*content=(["'])((?:(?!\\1)[\\s\\S])*)\\1[^>]*(?:property|name)=["']${k}["']`, 'i'))?.[2]);
  const img = m('og:image') ?? m('twitter:image');
  let image = null; try { if (img) image = web(new URL(img, r.url).href)?.replace(/^http:/, 'https:') ?? null; } catch {}
  const ig = host === 'instagram.com' && m('og:title')?.match(/^(.*?) on Instagram: ["“]?([\s\S]*?)["”]?$/);
  if (ig) return { url: href.split('?')[0], site: ig[1], title: ig[2].replace(/\s+/g, ' ').slice(0, 280), image, embed: /\/reels?\/|\/tv\//.test(u.pathname) || /video/.test(m('og:type') ?? '') ? 'ig:' + u.pathname.split('/').filter(Boolean).at(-1) : null };
  return { url: href, site: m('og:site_name') || host, title: m('og:title') || ent(h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]) || '', image, embed: await videoIn(html, m('og:title')).catch(() => null), html };
}
