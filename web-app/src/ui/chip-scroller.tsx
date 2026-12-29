import { createSignal, onCleanup, onMount, Show, type ParentProps } from 'solid-js';
import { Icon } from './icon';

/** Chip satu baris yang bisa digeser; di komputer muncul tombol ‹ › bila isinya tidak muat. */
export function ChipScroller(props: ParentProps) {
  let el!: HTMLDivElement;
  const [edge, setEdge] = createSignal({ l: false, r: false });
  const measure = () => setEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  const move = (dir: number) => el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: 'smooth' });
  onMount(() => {
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const mo = new MutationObserver(measure);
    mo.observe(el, { childList: true, characterData: true, subtree: true });
    measure();
    onCleanup(() => { ro.disconnect(); mo.disconnect(); });
  });
  return (
    <div class="chip-scroller">
      <Show when={edge().l}><button type="button" class="chip-arrow l" aria-label="Kategori sebelumnya" onClick={() => move(-1)}><Icon name="chevronLeft" /></button></Show>
      <div class="chips" ref={el} onScroll={measure}>{props.children}</div>
      <Show when={edge().r}><button type="button" class="chip-arrow r" aria-label="Kategori berikutnya" onClick={() => move(1)}><Icon name="chevronRight" /></button></Show>
    </div>
  );
}

/** Geser deretan chip supaya chip terpilih terlihat utuh (HP kecil). */
export const showActiveChip = (row?: HTMLElement) => requestAnimationFrame(() => {
  const on = row?.querySelector<HTMLElement>('.chip.on');
  if (row && on) row.scrollLeft += on.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - on.offsetWidth) / 2;
});
