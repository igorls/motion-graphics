const RATE = 48000;

export function audioWindow(from: number, to: number, fps: number) {
  const first = Math.round(from * fps), frames = Math.round(to * fps) - first;
  return { from: first / fps, frames, length: frames / fps, samples: Math.round(frames * RATE / fps) };
}

export function mixFilter(samples: number, length: number) {
  const fadeOut = Math.max(0, length - 0.6);
  return `aresample=${RATE},apad,atrim=end_sample=${samples},afade=t=out:st=${fadeOut}:d=0.6,alimiter=limit=0.891:level=false:latency=1,atrim=end_sample=${samples}`;
}

export function gainFilter(samples: number, gain: number) {
  return `aresample=${RATE},volume=${gain.toFixed(2)}dB,alimiter=limit=0.85:level=false:latency=1,apad,atrim=end_sample=${samples}`;
}
