import type { Page } from 'playwright-core';
import { closeSync, openSync, writeFileSync, rmSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { ivfHeader, verifyPacket } from './review-ivf';

export interface CaptureOptions {
  width: number; height: number; fps: number; first: number; frames: number;
  bitrate: number; samples: number | { min: number; max: number; tol: number }; shutter: number;
}

/** Private, bounded compressed-frame transport. A failed/partial take never reaches the muxer. */
export async function captureReview(page: Page, filename: string, o: CaptureOptions) {
  const header = ivfHeader(o.width, o.height, o.fps, o.frames);
  const fd = openSync(filename, 'wx');
  let frames = 0, connected = false, failure: Error | undefined;
  let done = false;
  const token = '/' + randomUUID();
  let server: ReturnType<typeof Bun.serve> | undefined;
  try {
    writeFileSync(fd, header);
    server = Bun.serve({
      hostname: '127.0.0.1', port: 0,
      fetch(req, srv) {
        if (new URL(req.url).pathname !== token || connected) return new Response('not found', { status: 404 });
        if (srv.upgrade(req)) { connected = true; return; }
        return new Response('ws only', { status: 400 });
      },
      websocket: {
        maxPayloadLength: 32 * 1024 * 1024,
        message(ws, msg) {
          try {
            if (typeof msg === 'string' || frames >= o.frames) throw new Error('unexpected review packet');
            verifyPacket(msg, frames);
            writeFileSync(fd, msg);
            ws.send(String(++frames));
          } catch (e) { failure = e as Error; ws.close(1011, 'invalid review frame'); }
        },
        close() { if (frames !== o.frames && !failure) failure = new Error('incomplete review stream'); },
      },
    });
    const result: { frames: number; ms: number; used: Record<string, number> } = await page.evaluate(
      opts => (window as any).__mg.review(opts), { ...o, ws: `ws://127.0.0.1:${server.port}${token}` });
    if (failure) throw failure;
    if (frames !== o.frames || result.frames !== frames) throw new Error('review frame count mismatch');
    done = true;
    return result;
  } finally {
    server?.stop(true);
    closeSync(fd);
    if (!done) rmSync(filename, { force: true });
  }
}
