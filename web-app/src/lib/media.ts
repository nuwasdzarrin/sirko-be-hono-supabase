import { createSignal } from 'solid-js';
import { HP } from './breakpoints';

/** Tampilan HP & tablet (app bar + navigasi bawah, Material 3) — batas sama dengan `@media (--hp)` di CSS. */
const mql = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(HP) : null;
const [mobile, setMobile] = createSignal(mql?.matches ?? false);
mql?.addEventListener('change', (e) => setMobile(e.matches));

export const isMobile = mobile;
