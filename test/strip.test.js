import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { stripLocation } from '../public/strip.js';

// Android-style files keep the place in a binary "loci" box, iPhone-style ones as text.
for (const [name, trace] of [['located.mp4', 'loci'], ['located.mov', '+21.0285']]) test(`${name}: location removed, video still plays`, async () => {
  const before = readFileSync(new URL(name, import.meta.url));
  assert.ok(before.includes(trace));
  const after = Buffer.from(await (await stripLocation(new Blob([before], { type: 'video/mp4' }))).arrayBuffer());
  assert.ok(!after.includes(trace));
  const out = mkdtempSync(tmpdir() + '/strip') + '/' + name; writeFileSync(out, after);
  const frames = f => execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'framemd5', '-'], { encoding: 'utf8' });
  assert.equal(frames(out), frames(new URL(name, import.meta.url).pathname));
});
