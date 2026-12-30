/**
 * Satu-satunya batas tampilan HP ↔ desktop, dipakai JS (lib/media.ts) dan CSS: di file .css tulis
 * `@media (--hp)`, `(--tablet)`, atau `(--desktop)`, diganti saat build oleh plugin di vite.config.ts.
 *
 * Tampilan HP (app bar + navigasi bawah) = layar ≤ 1024px, ATAU tablet layar sentuh sampai 1366px
 * (iPad / tablet Android mendatar). Laptop dengan mouse mulai 1025px = tampilan desktop.
 */
export const HP = '(max-width: 1024px), (max-width: 1366px) and (pointer: coarse)';
/** Kebalikan persis dari HP (tanpa `not` bertingkat, yang tak dikenal browser lama). */
export const DESKTOP = '(min-width: 1367px), (min-width: 1025px) and (pointer: fine), (min-width: 1025px) and (pointer: none)';

/** Bagian lebar dari tampilan HP (tablet, HP mendatar): susunan sama, kartu lebih banyak per baris. */
export const TABLET = '(min-width: 600px) and (max-width: 1024px), (min-width: 1025px) and (max-width: 1366px) and (pointer: coarse)';

export const expandMedia = (css: string) => css.replace(/@media \(--hp\)/g, `@media ${HP}`).replace(/@media \(--desktop\)/g, `@media ${DESKTOP}`).replace(/@media \(--tablet\)/g, `@media ${TABLET}`);
