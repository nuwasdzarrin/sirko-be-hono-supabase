/**
 * Pembuat PDF kecil (A4, teks + garis + kotak) tanpa pustaka tambahan: jalan offline dan tak menambah
 * unduhan aplikasi. Memakai font bawaan PDF (Helvetica), jadi hanya huruf Latin; aksen dilepas,
 * emoji & aksara lain dibuang.
 */

const W_REG = '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
const W_BOLD = '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'.split(' ').map(Number);

export const PAGE_W = 595;
export const PAGE_H = 842;

export const plain = (s: string) =>
  s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...').replace(/[·•]/g, '-')
    .normalize('NFD').replace(/\s/g, ' ').replace(/[^\x20-\x7e]/g, '').replace(/ +/g, ' ').trim();

export const textWidth = (s: string, size: number, bold = false) =>
  [...s].reduce((w, c) => w + (bold ? W_BOLD : W_REG)[c.charCodeAt(0) - 32]!, 0) * size / 1000;

/** Satu baris; kepanjangan → dipotong "...". */
export function fit(s: string, width: number, size: number, bold = false): string {
  let t = plain(s);
  if (textWidth(t, size, bold) <= width) return t;
  while (t && textWidth(`${t}...`, size, bold) > width) t = t.slice(0, -1);
  return `${t.trimEnd()}...`;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');

export interface TextOpts { size?: number; bold?: boolean; color?: string; width?: number; align?: 'left' | 'right' }

export class Pdf {
  private pages: string[][] = [];
  constructor(private title: string) {
    this.addPage();
  }
  get pageCount() {
    return this.pages.length;
  }
  addPage() {
    this.pages.push([]);
  }
  private put(op: string, page = this.pages.length - 1) {
    this.pages[page]!.push(op);
  }
  /** `y` = garis dasar huruf, dihitung dari atas halaman. */
  text(s: string, x: number, y: number, o: TextOpts = {}, page?: number) {
    const size = o.size ?? 10;
    const t = o.width == null ? plain(s) : fit(s, o.width, size, o.bold);
    const left = o.align === 'right' ? x + (o.width ?? 0) - textWidth(t, size, o.bold) : x;
    this.put(`BT /${o.bold ? 'B' : 'R'} ${size} Tf ${rgb(o.color ?? '#151a2d')} rg ${left.toFixed(2)} ${(PAGE_H - y).toFixed(2)} Td (${t.replace(/[\\()]/g, '\\$&')}) Tj ET`, page);
  }
  line(x1: number, x2: number, y: number, color = '#dde1ea', width = 0.7) {
    this.put(`${rgb(color)} RG ${width} w ${x1} ${(PAGE_H - y).toFixed(2)} m ${x2} ${(PAGE_H - y).toFixed(2)} l S`);
  }
  rect(x: number, y: number, w: number, h: number, color: string) {
    this.put(`${rgb(color)} rg ${x} ${(PAGE_H - y - h).toFixed(2)} ${w} ${h} re f`);
  }
  output(): Uint8Array<ArrayBuffer> {
    // 1 katalog, 2 daftar halaman, 3–4 font, 5 info, lalu halaman + isinya berpasangan.
    const font = (name: string) => `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;
    const objs = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      `<< /Type /Pages /Count ${this.pages.length} /Kids [${this.pages.map((_, i) => `${6 + i * 2} 0 R`).join(' ')}] >>`,
      font('Helvetica'),
      font('Helvetica-Bold'),
      `<< /Title (${plain(this.title).replace(/[\\()]/g, '\\$&')}) /Producer (Sirko) >>`,
    ];
    this.pages.forEach((ops, i) => {
      const body = ops.join('\n');
      objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /R 3 0 R /B 4 0 R >> >> /Contents ${7 + i * 2} 0 R >>`);
      objs.push(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
    });
    let out = '%PDF-1.4\n';
    const at: number[] = [];
    objs.forEach((o, i) => {
      at.push(out.length);
      out += `${i + 1} 0 obj\n${o}\nendobj\n`;
    });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}`;
    out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return new TextEncoder().encode(out); // seluruh isi ASCII → 1 huruf = 1 byte, posisi xref tepat
  }
}
