import { describe, expect, test } from 'bun:test';
import { rgbaToI420, timestamp } from '../src/engine/review-encode';
import { frameRate, ivfHeader, verifyPacket } from './review-ivf';

describe('review encoding invariants', () => {
  test('converts bottom-up RGB to limited-range I420, including odd dimensions', () => {
    const w=1919,h=3, raw=new Uint8Array(w*h*4), dst=new Uint8Array(w*h+2*Math.ceil(w/2)*Math.ceil(h/2));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(y*w+x)*4, v=[0,127,255][y]!;
      raw.set([v,v,v,255],i);
    }
    rgbaToI420(raw,dst,w,h);
    expect(dst[0]).toBe(235);expect(dst[w-1]).toBe(235);
    expect(dst[w]).toBe(125);expect(dst[2*w]).toBe(16);
    expect(dst[3*w-1]).toBe(16);expect(dst.slice(w*h).every(v=>v===128||v===127)).toBe(true);
    expect(() => rgbaToI420(raw,raw,w,h)).toThrow();
    expect(() => rgbaToI420(raw,new Uint8Array(2),w,h)).toThrow();
    const red=new Uint8Array([255,0,0,255]);const i420=new Uint8Array(3);
    rgbaToI420(red,i420,1,1);
    expect([...i420]).toEqual([63,102,240]);
  });

  test('timestamps derive from the index and retain NTSC frame rate', () => {
    const fps=30000/1001;
    expect(frameRate(fps)).toEqual([30000,1001]);
    expect(frameRate(30)).toEqual([30,1]);
    expect(frameRate(29.97)).toEqual([2997,100]);
    expect(timestamp(30000,fps)).toBe(1_001_000_000);
    expect(timestamp(1,fps)).toBe(33367);
    expect(timestamp(2,fps)).toBe(66733);
    expect(() => frameRate(0)).toThrow();
  });

  test('IVF header and packet bounds', () => {
    const bytes=ivfHeader(1920,1080,30000/1001,210), v=new DataView(bytes.buffer);
    expect(String.fromCharCode(...bytes.slice(0,4))).toBe('DKIF');
    expect(String.fromCharCode(...bytes.slice(8,12))).toBe('VP80');
    expect(v.getUint16(12,true)).toBe(1920);
    expect(v.getUint16(14,true)).toBe(1080);
    expect(v.getUint32(16,true)).toBe(30000);
    expect(v.getUint32(20,true)).toBe(1001);
    expect(v.getUint32(24,true)).toBe(210);
    expect(() => ivfHeader(1920,1080,30,0)).toThrow();
    const packet = new Uint8Array(15); const p=new DataView(packet.buffer);
    p.setUint32(0,3,true); p.setBigUint64(4,6n,true);
    expect(() => verifyPacket(packet,6)).not.toThrow();
    expect(() => verifyPacket(packet,5)).toThrow();
    expect(() => verifyPacket(packet.subarray(0,14),6)).toThrow();
  });
});
