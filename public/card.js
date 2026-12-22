// Draws a post as a 1080 x 1350 picture for stories and group chats.
const W = 1080, H = 1350, PAD = 64;
const once = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; setTimeout(no, 4000); i.src = src; });
const load = src => once(src).catch(() => once(src + (src.startsWith('/api') ? '&again' : '')));

function lines(x, text, width, most) {
  const out = ['']; let cut = false;
  for (const w of text.split(/\s+/)) {
    const next = (out.at(-1) + ' ' + w).trim();
    if (!out.at(-1) || x.measureText(next).width <= width) out[out.length - 1] = next;
    else if (out.length < most) out.push(w); else { cut = true; break; }
  }
  if (cut) { let l = out.at(-1); while (x.measureText(l + '…').width > width) l = l.slice(0, -1); out[out.length - 1] = l.replace(/[\s,.;:]+$/, '') + '…'; }
  return out;
}

export async function card(p, post, face) {
  const clip = p.kind === 'clip' ? post.querySelector('video') : null;
  const src = p.image?.startsWith('/') ? p.image : '/api/pic?post=' + p.id;
  const pic = clip ? (clip.readyState > 1 ? clip : null) : p.image ? await load(src).catch(() => null) : null;
  const text = p.text || 'Something good', size = pic ? 50 : text.length > 140 ? 64 : 84, font = `600 ${size}px Onest`;
  await Promise.all([document.fonts.load(font, text), document.fonts.load('700 44px Onest')]);
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d');
  x.fillStyle = post.style.getPropertyValue('--c') || '#ffd84d'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#14181d'; x.textBaseline = 'alphabetic'; x.font = font; x.letterSpacing = `${-size * .02}px`;
  const ls = lines(x, text, W - PAD * 2, pic ? 3 : 10), step = size * 1.22, foot = H - PAD - 6;
  let y = pic ? foot - 92 - (ls.length - 1) * step : (H - 100 - ls.length * step) / 2 + size;
  if (pic) {
    const h = y - size - 34 - PAD, w = W - PAD * 2, iw = pic.videoWidth || pic.naturalWidth, ih = pic.videoHeight || pic.naturalHeight, k = Math.max(w / iw, h / ih);
    x.save(); x.beginPath(); x.roundRect(PAD, PAD, w, h, 52); x.clip();
    x.drawImage(pic, PAD + (w - iw * k) / 2, PAD + (h - ih * k) / 2, iw * k, ih * k); x.restore();
    if (p.embed || clip) {
      const cx = W / 2, cy = PAD + h / 2; x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, 66, 0, 7); x.fill();
      x.fillStyle = '#14181d'; x.beginPath(); x.moveTo(cx - 19, cy - 30); x.lineTo(cx - 19, cy + 30); x.lineTo(cx + 32, cy); x.fill();
    }
  }
  x.fillStyle = '#14181d'; for (const l of ls) { x.fillText(l, PAD, y); y += step; }
  const smile = await load('data:image/svg+xml,' + encodeURIComponent(face.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112" fill="none" stroke="#14181d" stroke-width="1.9" stroke-linecap="round"').replace('r="9.200"', 'r="9.200" fill="#fff" stroke="none"').replace('r="9.2"', 'r="9.2" fill="#fff" stroke="none"')));
  x.drawImage(smile, PAD - 7, foot - 45, 62, 62);
  x.font = '700 40px Onest'; x.fillText('goodtoday', PAD + 64, foot);
  x.font = '500 32px Onest'; x.letterSpacing = '0px'; x.textAlign = 'right'; x.fillText('goodtoday.pages.dev', W - PAD, foot);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
}
