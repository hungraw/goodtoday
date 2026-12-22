import { Input, Output, Conversion, Quality, BlobSource, BufferTarget, Mp4OutputFormat, MP4, QTFF, WEBM } from '/mediabunny.js';
import { stripLocation } from '/strip.js';

const MOST = 12e6;
// Shrinks a video on the visitor's own device: at most 1280 pixels long, 30 frames a second, about 10 MB a minute.
async function shrink(file, seconds, progress) {
  const input = new Input({ source: new BlobSource(file), formats: [MP4, QTFF, WEBM] });
  const v = await input.getPrimaryVideoTrack(), [w, h] = [await v.getDisplayWidth(), await v.getDisplayHeight()], k = Math.min(1, 1280 / Math.max(w, h)), even = n => Math.round(n * k / 2) * 2;
  const fps = (await v.computePacketStats(90)).averagePacketRate, out = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  const job = await Conversion.init({
    input, output: out, tracks: 'primary', tags: {}, showWarnings: false,
    video: { codec: 'avc', width: even(w), height: even(h), fit: 'fill', frameRate: fps > 31 ? 30 : undefined, quality: new Quality({ bitrate: Math.round(Math.min(1.3e6, file.size * 8 / seconds)) }), keyFrameInterval: 2, forceTranscode: true, allowTransformationMetadata: false },
    audio: { codec: 'aac', quality: new Quality({ bitrate: 96000 }) },
  });
  if (!job.isValid || job.discardedTracks.length) throw new Error('not supported');
  job.onProgress = progress;
  await job.execute();
  return new Blob([out.target.buffer], { type: 'video/mp4' });
}
export async function prepare(file, seconds, progress) {
  const small = await shrink(file, seconds, progress).catch(e => console.warn('video kept as it was:', e));
  if (small?.size <= MOST) return small;
  // An older browser can't shrink it, so only a small original can be sent.
  if (file.size > MOST) throw new Error('This browser can’t shrink that video. Use one under 12 MB, or add a link to it.');
  return file.type === 'video/webm' ? file : stripLocation(file);
}
