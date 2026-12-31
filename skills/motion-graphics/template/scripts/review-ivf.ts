// IVF framing for a fixed-rate VP8 review. The muxer consumes compressed frames without re-encoding.
export function frameRate(fps: number): [number, number] {
  if (!Number.isFinite(fps) || fps <= 0 || fps > 1000) throw new Error('invalid review frame rate');
  // Preserve integer and common NTSC fractions, otherwise use a bounded rational approximation.
  let denominator = Number.isInteger(fps) ? 1 : Math.abs(Math.round(fps * 1001) / 1001 - fps) < 1e-9 ? 1001 : 1_000_000;
  let numerator = Math.round(fps * denominator);
  const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
  const g = gcd(numerator, denominator);
  numerator /= g; denominator /= g;
  if (numerator <= 0 || numerator > 0xffffffff || denominator > 0xffffffff) throw new Error('unsupported review frame rate');
  return [numerator, denominator];
}

export function ivfHeader(width: number, height: number, fps: number, frames: number) {
  if (![width, height].every(n => Number.isInteger(n) && n > 0 && n <= 65535) ||
      !Number.isInteger(frames) || frames <= 0 || frames > 0xffffffff) throw new Error('invalid review dimensions/frame count');
  const [rate, scale] = frameRate(fps);
  const bytes = new Uint8Array(32), h = new DataView(bytes.buffer);
  h.setUint32(0, 0x46494b44, true); // DKIF
  h.setUint16(6, 32, true); h.setUint32(8, 0x30385056, true); // VP80
  h.setUint16(12, width, true); h.setUint16(14, height, true);
  h.setUint32(16, rate, true); h.setUint32(20, scale, true);
  h.setUint32(24, frames, true);
  return bytes;
}

export function verifyPacket(bytes: Uint8Array, index: number) {
  if (bytes.byteLength <= 12) throw new Error('empty or truncated review packet');
  const h = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (h.getUint32(0, true) !== bytes.byteLength - 12 || h.getBigUint64(4, true) !== BigInt(index))
    throw new Error('invalid review packet size or index');
}
