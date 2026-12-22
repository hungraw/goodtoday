// Asks the real AI about posts marked by hand: npm run test:ai. Uses about a third of the free daily allowance.
// n is a no, 1 to 5 is a yes with that score.
import { readFileSync } from 'node:fs';
import { getPlatformProxy } from 'wrangler';
import { judgeStories, judgeVisitor } from '../../src/editor.js';
const read = f => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const { env, dispose } = await getPlatformProxy();
const mixed = read('headlines.json').map(([want, source, text], i) => ({ want, source: source.replace('*', ''), trust: source.startsWith('*') ? 1 : 0, text, i })).sort((a, b) => a.i * 37 % 101 - b.i * 37 % 101);
const parts = Array.from({ length: Math.ceil(mixed.length / 12) }, (_, k) => mixed.slice(k * 12, k * 12 + 12));
for (let k = 0; k < parts.length; k += 6) await Promise.all(parts.slice(k, k + 6).map(async part => (await judgeStories(env, part, [])).forEach((g, i) => { part[i].got = g; })));
const good = mixed.filter(p => p.want !== 'n'), bad = mixed.filter(p => p.want === 'n');
const wrong = [...good.filter(p => !/yes|repeat/.test(p.got?.verdict)), ...bad.filter(p => p.got?.verdict === 'yes')];
for (const p of wrong) console.log(`wanted ${p.want}, got ${p.got?.verdict} | ${p.text.slice(0, 100)} | ${p.got?.why ?? ''}`);
let right = 0, pairs = 0;
for (const a of good) for (const b of good) if (a.want - b.want >= 2 && a.got?.score && b.got?.score) { pairs++; right += a.got.score > b.got.score; }
const visitors = await Promise.all(read('visitors.json').map(async ([want, post]) => ({ want, post, got: await judgeVisitor(env, post) })));
const missed = visitors.filter(v => !v.want.split('/').includes(v.got?.verdict));
for (const v of missed) console.log(`visitor: wanted ${v.want}, got ${v.got?.verdict} | ${JSON.stringify(v.post).slice(0, 100)}`);
console.log(`good stories kept ${good.length - wrong.filter(p => p.want !== 'n').length}/${good.length}, bad ones let in ${bad.filter(p => p.got?.verdict === 'yes').length}/${bad.length}, clearly better story scored higher ${Math.round(right / pairs * 100)}%, visitor posts right ${visitors.length - missed.length}/${visitors.length}`);
await dispose();
