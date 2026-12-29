import { describe, expect, it } from 'vitest';
import { inkBox, isLogoData, otsu, toGray, toMono } from '../src/lib/logo';

const px = (...p: number[][]) => Uint8ClampedArray.from(p.flat());

describe('logo struk (hitam-putih)', () => {
  it('latar transparan jadi putih kertas', () => {
    expect([...toGray(px([0, 0, 0, 0], [0, 0, 0, 255]), 2)]).toEqual([255, 0]);
  });
  it('logo putih berlatar transparan tetap tercetak (siluet)', () => {
    expect([...toGray(px([255, 255, 255, 255], [255, 255, 255, 0]), 2)]).toEqual([0, 255]);
  });
  it('tegas: warna logo jadi hitam, latar jadi putih — juga untuk logo berwarna terang', () => {
    const g = Float32Array.from([170, 170, 255, 255]);
    expect(otsu(g)).toBeGreaterThan(169);
    expect([...toMono(g, 2, 2, 'tegas')]).toEqual([1, 1, 0, 0]);
  });
  it('halus: abu-abu 50% menjadi kira-kira separuh titik hitam', () => {
    const m = toMono(new Float32Array(400).fill(128), 20, 20, 'halus');
    const black = m.reduce((s, v) => s + v, 0);
    expect(black).toBeGreaterThan(160);
    expect(black).toBeLessThan(240);
  });
  it('tepi kosong dibuang; gambar kosong ditolak', () => {
    const g = new Float32Array(25).fill(255);
    expect(inkBox(g, 5, 5)).toBeNull();
    g[12] = 0;
    expect(inkBox(g, 5, 5)).toEqual({ x: 2, y: 2, w: 1, h: 1 });
  });
  it('hanya PNG data URI yang diterima (path lokal HP diabaikan)', () => {
    expect(isLogoData('data:image/png;base64,AAAA')).toBe(true);
    expect(isLogoData('/data/user/0/id.sirko/store_logo/logo.png')).toBe(false);
    expect(isLogoData('data:image/svg+xml;base64,AAAA')).toBe(false);
  });
});
