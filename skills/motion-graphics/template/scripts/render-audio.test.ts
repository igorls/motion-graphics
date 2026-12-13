import { afterAll, describe, expect, test } from 'bun:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { audioWindow, gainFilter, mixFilter } from './render-audio';

const dir = mkdtempSync(path.join(tmpdir(), 'render-audio-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function run(args: string[]) {
  const p = Bun.spawnSync(args, { stdout: 'pipe', stderr: 'pipe' });
  if (p.exitCode !== 0) throw new Error(`${args[0]} failed: ${p.stderr.toString()}`);
  return p.stdout;
}

function durations(file: string) {
  const probe = JSON.parse(run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,duration:format=duration', '-of', 'json', file]).toString());
  return {
    video: +probe.streams.find((s: any) => s.codec_type === 'video').duration,
    audio: +probe.streams.find((s: any) => s.codec_type === 'audio').duration,
    format: +probe.format.duration,
  };
}

function onset(file: string) {
  const pcm = run(['ffmpeg', '-v', 'error', '-i', file, '-map', '0:a', '-ac', '1', '-ar', '48000', '-f', 'f32le', '-']);
  const view = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  for (let i = 0; i < pcm.byteLength / 4; i++) if (Math.abs(view.getFloat32(i * 4, true)) > 0.05) return i / 48000;
  throw new Error('transient not found');
}

describe('render audio alignment', () => {
  test('uses the same rounded endpoints as the frame stream', () => {
    expect(audioWindow(0.02, 1.06, 30)).toEqual({ from: 1 / 30, frames: 31, length: 31 / 30, samples: 49600 });
  });

  for (const [name, frames, sourceLength] of [['whole', 450, 15], ['partial-packet', 31, 0.8]] as const) {
    test(`${name}: untouched and gain-corrected tracks match the frames and keep the transient`, () => {
      const { length, samples } = audioWindow(0, frames / 30, 30);
      const base = path.join(dir, `${name}.mp4`), norm = path.join(dir, `${name}-norm.mp4`);
      run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', `color=c=blue:s=160x160:r=30:d=${length}`,
        '-f', 'lavfi', '-i', `aevalsrc=0.5*sin(2*PI*1000*t)*between(t\\,0.4\\,0.42):s=48000:d=${sourceLength}`,
        '-filter_complex', `[1:a]${mixFilter(samples, length)}[a]`, '-map', '0:v', '-map', '[a]',
        '-c:v', 'libx264', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movie_timescale', '48000', base]);
      run(['ffmpeg', '-v', 'error', '-y', '-i', base, '-map', '0', '-c:v', 'copy',
        '-af', gainFilter(samples, 2), '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movie_timescale', '48000', norm]);
      for (const file of [base, norm]) {
        const d = durations(file);
        expect(Math.abs(d.video - length)).toBeLessThan(1 / 48000);
        expect(Math.abs(d.audio - length)).toBeLessThan(1 / 48000);
        expect(Math.abs(d.format - length)).toBeLessThan(1 / 48000);
        expect(Math.abs(onset(file) - 0.4)).toBeLessThan(0.003);
      }
    }, 30000);
  }
});
