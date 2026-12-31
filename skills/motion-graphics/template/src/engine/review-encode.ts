// The review encoder uses the exact post-composited RGBA8 pixels, not a canvas snapshot.
// Canvas snapshots can capture stale frames in a headless browser. WebGL readback is bottom-up.
/** Convert bottom-up display RGB into top-down, limited-range BT.709 I420.
 * VP8's bitstream cannot communicate RGB conversion range reliably across decoders; explicitly
 * convert before encoding rather than relying on an implementation-dependent RGB->YUV conversion.
 * Every 2x2 chroma block is averaged; duplicate edge samples for odd-sized images.
 */
export function rgbaToI420(src: Uint8Array, dst: Uint8Array, w: number, h: number) {
  const area = w*h, cw = Math.ceil(w/2), ch = Math.ceil(h/2), cArea = cw*ch;
  if (!Number.isInteger(w) || !Number.isInteger(h) || w <= 0 || h <= 0 ||
      src.length !== area*4 || dst.length !== area+2*cArea || src.buffer === dst.buffer)
    throw new Error('invalid RGBA/I420 buffers');
  const y8 = (r: number,g: number,b: number) => Math.min(235,16+((47*r+157*g+16*b+128)>>8));
  for (let y=0;y<h;y+=2) {
    const yn=Math.min(y+1,h-1), row0=(h-1-y)*w*4, row1=(h-1-yn)*w*4;
    for (let x=0;x<w;x+=2) {
      const xn=Math.min(x+1,w-1), a=row0+x*4, b=row0+xn*4, c=row1+x*4, d=row1+xn*4;
      const ar=src[a]!, ag=src[a+1]!, ab=src[a+2]!, br=src[b]!, bg=src[b+1]!, bb=src[b+2]!;
      const cr=src[c]!, cg=src[c+1]!, cb=src[c+2]!, dr=src[d]!, dg=src[d+1]!, db=src[d+2]!;
      dst[y*w+x]=y8(ar,ag,ab); dst[y*w+xn]=y8(br,bg,bb);
      dst[yn*w+x]=y8(cr,cg,cb); dst[yn*w+xn]=y8(dr,dg,db);
      const rs=ar+br+cr+dr, gs=ag+bg+cg+dg, bs=ab+bb+cb+db;
      const i=(y>>1)*cw+(x>>1);
      dst[area+i]=Math.min(240,Math.max(16,128+((-26*rs-87*gs+112*bs+512)>>10)));
      dst[area+cArea+i]=Math.min(240,Math.max(16,128+((112*rs-102*gs-10*bs+512)>>10)));
    }
  }
}

// Use local frame indices, never accumulated floating-point timestamps.
export function timestamp(index: number, fps: number) { return Math.round(index * 1_000_000 / fps); }

export interface ReviewOptions {
  first: number; frames: number; fps: number; width: number; height: number;
  ws: string; bitrate: number;
}

/** Bounded VP8 encode + compressed transfer. No video frames are dropped, even if encoding is slower. */
export async function encodeReview(o: ReviewOptions, pixels: (index: number, buf: Uint8Array) => Promise<number>) {
  if (!globalThis.VideoEncoder || !globalThis.VideoFrame) throw new Error('WebCodecs unavailable; use video --samples 1 --preset ultrafast for a draft');
  const config: VideoEncoderConfig = { codec: 'vp8', width: o.width, height: o.height, bitrate: o.bitrate,
    framerate: o.fps, hardwareAcceleration: 'prefer-software', latencyMode: 'realtime' };
  if (!(await VideoEncoder.isConfigSupported(config)).supported) throw new Error('VP8 WebCodecs unavailable; use video --samples 1 --preset ultrafast for a draft');

  const sock = new WebSocket(o.ws);
  let error: Error | undefined;
  let acked = 0, submitted = 0, emitted = 0;
  const fail = (message: string) => { error ??= new Error(message); };
  sock.onmessage = (e) => {
    const n = Number(e.data);
    if (!Number.isInteger(n) || n !== acked + 1 || n > emitted) fail('invalid review frame acknowledgement');
    else acked = n;
  };
  sock.onerror = () => fail('review socket error');
  sock.onclose = () => fail('review socket closed before completion');
  async function waitUntil(ready: () => boolean) {
    const deadline = performance.now() + 30_000;
    while (!ready()) {
      if (error) throw error;
      if (performance.now() >= deadline) throw new Error('review encoder/transport stalled');
      await new Promise(r => setTimeout(r, 2));
    }
    if (error) throw error;
  }
  const used: Record<number, number> = {};
  let encoder: VideoEncoder | undefined;
  try {
    await waitUntil(() => sock.readyState === WebSocket.OPEN);
    encoder = new VideoEncoder({
      output(chunk) {
        if (error) return;
        // VP8 emits in presentation order. Fail rather than silently mux a missing/reordered frame.
        if (emitted >= submitted || chunk.timestamp !== timestamp(emitted, o.fps) || !chunk.byteLength) {
          fail('review encoder dropped or reordered a frame'); return;
        }
        if (emitted === 0 && chunk.type !== 'key') { fail('review stream did not start with a keyframe'); return; }
        const bytes = new Uint8Array(12 + chunk.byteLength);
        const header = new DataView(bytes.buffer);
        header.setUint32(0, chunk.byteLength, true);
        header.setBigUint64(4, BigInt(emitted), true); // IVF timestamp in frame-rate timebase
        chunk.copyTo(bytes.subarray(12));
        try { emitted++; sock.send(bytes); } catch { fail('failed to send compressed review frame'); }
      },
      error(e) { fail('review encode failed: ' + e.message); },
    });
    encoder.configure(config);
    const raw = new Uint8Array(o.width * o.height * 4);
    const yuv = new Uint8Array(o.width*o.height+2*Math.ceil(o.width/2)*Math.ceil(o.height/2));
    const t0 = performance.now();
    for (let i = 0; i < o.frames; i++) {
      await waitUntil(() => submitted - acked < 8 && encoder!.encodeQueueSize < 8 && sock.bufferedAmount < 16 * 1024 * 1024);
      const k = await pixels(o.first + i, raw);
      used[k] = (used[k] ?? 0) + 1;
      rgbaToI420(raw, yuv, o.width, o.height);
      if (error) throw error;
      const frame = new VideoFrame(yuv, { format: 'I420', codedWidth: o.width, codedHeight: o.height,
        colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false },
        timestamp: timestamp(i, o.fps), duration: timestamp(i+1, o.fps) - timestamp(i, o.fps) });
      try {
        submitted++;
        encoder.encode(frame, { keyFrame: i % Math.max(1, Math.round(o.fps)) === 0 });
      } finally { frame.close(); }
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([encoder.flush(), new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('review encoder flush timed out')), 30_000);
      })]);
    } finally { if (timer !== undefined) clearTimeout(timer); }
    if (error) throw error;
    if (emitted !== o.frames) throw new Error('review encoder frame count mismatch');
    await waitUntil(() => acked === o.frames);
    return { used, frames: emitted, ms: performance.now() - t0 };
  } finally {
    if (encoder && encoder.state !== 'closed') encoder.close();
    sock.close();
  }
}
