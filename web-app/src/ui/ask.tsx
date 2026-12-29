import { createSignal, Show } from 'solid-js';
import { Modal } from '../pages/ui';

/**
 * Pertanyaan ya/tidak dengan dialog aplikasi (pengganti confirm()/prompt() bawaan browser): tombol
 * bernama jelas, tampil sama di HP & komputer. Esc / klik latar = batal.
 */
interface AskOptions { title: string; text?: string; ok: string; cancel?: string; danger?: boolean; /** Pilihan aman = batal (tombolnya yang ditonjolkan). */ safe?: boolean; input?: { label: string; value: string } }
type Pending = AskOptions & { done: (v: string | null) => void };

const [pending, setPending] = createSignal<Pending | null>(null);

function open(o: AskOptions): Promise<string | null> {
  pending()?.done(null);
  return new Promise((resolve) => setPending({ ...o, done: (v) => { setPending(null); resolve(v); } }));
}

export const ask = async (o: Omit<AskOptions, 'input'>): Promise<boolean> => (await open(o)) !== null;
export const askText = (o: AskOptions & { input: { label: string; value: string } }): Promise<string | null> => open(o);

export function AskHost() {
  return (
    <Show when={pending()} keyed>
      {(p) => {
        let input: HTMLInputElement | undefined;
        return (
          <Modal title={p.title} onClose={() => p.done(null)}>
            <form class="ask" onSubmit={(e) => { e.preventDefault(); p.done(input?.value ?? ''); }}>
              <Show when={p.text}><p class="ask-text">{p.text}</p></Show>
              <Show when={p.input}>
                {(i) => <div class="field"><label for="ask-in">{i().label}</label><input id="ask-in" ref={input} value={i().value} maxlength="60" autofocus onFocus={(e) => e.currentTarget.select()} /></div>}
              </Show>
              <div class="ask-btns">
                <button type="button" class={`btn ${p.safe ? 'primary' : ''}`} data-autofocus={p.danger || p.safe ? '' : undefined} onClick={() => p.done(null)}>{p.cancel ?? 'Batal'}</button>
                <button class={`btn ${p.danger ? 'danger' : p.safe ? '' : 'primary'}`} data-autofocus={!p.danger && !p.safe && !p.input ? '' : undefined}>{p.ok}</button>
              </div>
            </form>
          </Modal>
        );
      }}
    </Show>
  );
}
