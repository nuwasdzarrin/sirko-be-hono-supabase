import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { expandMedia } from '../src/lib/breakpoints';
import { isIos, LATER_MS, mayInvite } from '../src/lib/install';

describe('batas tampilan', () => {
  it('semua token @media terganti; tak ada batas lama 700px tertinggal', () => {
    for (const f of ['styles', 'theme', 'mobile']) {
      const css = expandMedia(readFileSync(new URL(`../src/${f}.css`, import.meta.url), 'utf8'));
      expect(css).not.toMatch(/@media \(--/);
      expect(css).not.toMatch(/@media[^{]*70[01]px/);
    }
  });
});

describe('ajakan pasang aplikasi', () => {
  it('tidak muncul di Kasir & selama 14 hari setelah "Nanti saja"', () => {
    const now = 1_800_000_000_000;
    expect(mayInvite('/app', 0, now)).toBe(true);
    expect(mayInvite('/app/kasir', 0, now)).toBe(false);
    expect(mayInvite('/app/produk', now - LATER_MS + 1, now)).toBe(false);
    expect(mayInvite('/app/produk', now - LATER_MS, now)).toBe(true);
  });
  it('mengenali iPhone & iPad (iPadOS mengaku Mac), bukan Mac biasa', () => {
    expect(isIos('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5)).toBe(true);
    expect(isIos('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
    expect(isIos('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
  });
});
