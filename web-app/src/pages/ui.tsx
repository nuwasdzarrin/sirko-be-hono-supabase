import { onCleanup, onMount, Show, type JSX, type ParentProps } from 'solid-js';
import { Portal } from 'solid-js/web';
import { num, parseRp } from '../pos/calc';
import { Icon, type IconName } from '../ui/icon';
import { isMobile } from '../lib/media';

const stack: object[] = [];
/** Ada dialog terbuka? (pintasan keyboard halaman harus diam) */
export const modalOpen = () => stack.length > 0;

/** Tab berputar di dalam dialog — tidak bocor ke halaman di belakangnya. */
function trapTab(e: KeyboardEvent, el: HTMLElement) {
  const items = [...el.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [tabindex="0"]')].filter((x) => !(x as HTMLButtonElement).disabled && x.getClientRects().length > 0);
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return e.preventDefault();
  const at = document.activeElement;
  if (!el.contains(at) || at === el || at === (e.shiftKey ? first : last)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  }
}

/** Dialog modal: Esc / klik latar = tutup; fokus masuk ke dialog & kembali ke tombol asal saat ditutup. */
export function Modal(props: ParentProps<{ title: string; onClose: () => void; wide?: boolean; footer?: JSX.Element }>) {
  let el: HTMLDivElement | undefined;
  const id = {};
  const before = document.activeElement as HTMLElement | null;
  const onKey = (e: KeyboardEvent) => {
    if (stack[stack.length - 1] !== id) return; // hanya dialog paling atas
    if (e.key === 'Escape') {
      e.stopPropagation();
      props.onClose();
    } else if (e.key === 'Tab' && el) trapTab(e, el);
  };
  onMount(() => {
    stack.push(id);
    document.addEventListener('keydown', onKey, true);
    // Fokus masuk ke dialog (kolom pertama di komputer; di HP hanya bila diminta, supaya keyboard tak menutupi).
    queueMicrotask(() => {
      if (!el || el.contains(document.activeElement)) return;
      const first = el.querySelector<HTMLElement>('[data-autofocus], [autofocus]')
        ?? (isMobile() ? null : el.querySelector<HTMLElement>('.modal-body :is(input:not([type=checkbox], [type=radio], [type=file], [hidden]), select, textarea):not(:disabled)'));
      (first ?? el).focus();
    });
  });
  onCleanup(() => {
    stack.splice(stack.indexOf(id), 1);
    document.removeEventListener('keydown', onKey, true);
    if (before?.isConnected && !stack.length) before.focus({ preventScroll: true });
  });
  return (
    <Portal>
      <div class="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && props.onClose()}>
        <div ref={el} tabindex="-1" class={`modal ${props.wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={props.title}>
          <div class="modal-head">
            <h2>{props.title}</h2>
            <button class="x" aria-label="Tutup" onClick={() => props.onClose()}><Icon name="close" /></button>
          </div>
          <div class="modal-body">{props.children}</div>
          <Show when={props.footer}><div class="modal-foot">{props.footer}</div></Show>
        </div>
      </div>
    </Portal>
  );
}

/** Input rupiah: tampil "12.500", nilai integer. */
export function MoneyInput(props: { value: number; onInput: (n: number) => void; id?: string; autofocus?: boolean; placeholder?: string; ref?: (el: HTMLInputElement) => void; class?: string; label?: string }) {
  return (
    <input
      id={props.id}
      ref={(el) => {
        props.ref?.(el);
        // Nama untuk pembaca layar = label di kolom yang sama (banyak kolom uang tanpa id).
        if (!props.id) queueMicrotask(() => el.setAttribute('aria-label', props.label ?? el.closest('.field')?.querySelector('label')?.textContent ?? props.placeholder ?? 'Nominal'));
      }}
      class={props.class}
      inputmode="numeric"
      autocomplete="off"
      autofocus={props.autofocus}
      placeholder={props.placeholder ?? '0'}
      value={props.value ? num(props.value) : ''}
      onInput={(e) => {
        const n = parseRp(e.currentTarget.value);
        const el = e.currentTarget;
        props.onInput(n);
        el.value = n ? num(n) : '';
      }}
      onFocus={(e) => e.currentTarget.select()}
    />
  );
}

export interface ToastAction { label: string; run: () => void }
export function Toast(props: { msg: string; kind?: 'ok' | 'err' | 'warn'; action?: ToastAction }) {
  return (
    <Show when={props.msg}>
      <div class={`toast ${props.kind ?? 'ok'}`} role="status">{props.msg}<Show when={props.action}>{(a) => <button type="button" class="toast-act" onClick={() => a().run()}>{a().label}</button>}</Show></div>
    </Show>
  );
}

/** Keadaan kosong: ikon, judul, penjelasan singkat & (opsional) tombol langkah berikutnya. */
export function Empty(props: ParentProps<{ icon: IconName; title: string; hint?: string }>) {
  return (
    <div class="m-empty">
      <Icon name={props.icon} size={48} />
      <b>{props.title}</b>
      <Show when={props.hint}><span>{props.hint}</span></Show>
      {props.children}
    </div>
  );
}
