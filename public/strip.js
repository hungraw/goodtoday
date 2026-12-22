// Phones write the filming location into a video's "udta" and "meta" boxes. Renaming those boxes to "free"
// makes players skip them, and blanking their contents removes the data. File length stays the same, so nothing else moves.
const INSIDE = new Set(['moov', 'trak', 'mdia', 'moof', 'traf']);
export async function stripLocation(file) {
  const parts = []; let at = 0;
  while (at + 8 <= file.size) {
    const h = new DataView(await file.slice(at, at + 16).arrayBuffer());
    let size = h.getUint32(0); const type = name(h, 4);
    if (size === 1 && h.byteLength >= 16) size = Number(h.getBigUint64(8));
    if (size === 0) size = file.size - at;
    if (size < 8 || at + size > file.size) return at ? new Blob([...parts, file.slice(at)], { type: file.type }) : file;
    const box = file.slice(at, at + size);
    if (type === 'moov' || type === 'udta' || type === 'meta') {
      const b = new Uint8Array(await box.arrayBuffer()); walk(b, 0, b.length); parts.push(b);
    } else parts.push(box);
    at += size;
  }
  return new Blob([...parts, file.slice(at)], { type: file.type });
}
const name = (v, o) => String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3));
function walk(b, from, to) {
  const v = new DataView(b.buffer);
  for (let o = from; o + 8 <= to;) {
    const size = v.getUint32(o), type = name(v, o + 4);
    if (size < 8 || o + size > to) return;
    if (type === 'udta' || type === 'meta') { b.set([102, 114, 101, 101], o + 4); b.fill(0, o + 8, o + size); }
    else if (INSIDE.has(type)) walk(b, o + 8, o + size);
    o += size;
  }
}
