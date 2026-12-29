import { describe, expect, it } from 'vitest';
import { fieldMessage } from '../src/lib/validate';
import { fmtDate, fmtWhen } from '../src/lib/format';

const v = { valueMissing: false, typeMismatch: false, tooShort: false, patternMismatch: false, rangeUnderflow: false, rangeOverflow: false };
describe('pesan isian', () => {
  it('menyebut nama kolom dalam bahasa Indonesia', () => {
    expect(fieldMessage({ ...v, valueMissing: true }, 'Nama produk')).toBe('Nama produk wajib diisi.');
    expect(fieldMessage({ ...v, valueMissing: true }, 'No. HP / WA (opsional)')).toBe('No. HP / WA wajib diisi.');
    expect(fieldMessage({ ...v, tooShort: true }, 'Password', 8)).toBe('Password minimal 8 karakter.');
    expect(fieldMessage({ ...v, typeMismatch: true }, '')).toBe('Kolom ini belum benar.');
  });
});
describe('tanggal di layar', () => {
  it('satu bentuk', () => {
    const t = new Date(2026, 11, 29, 9, 5).getTime();
    expect(fmtDate(t)).toBe('29 Des 2026');
    expect(fmtWhen(t)).toBe('29 Des 2026, 09.05');
  });
});
