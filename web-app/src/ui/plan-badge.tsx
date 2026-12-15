import { Show } from 'solid-js';
import { A } from '@solidjs/router';
import { session } from '../state';
import { isActive } from '../lib/plan';
import { Icon } from './icon';

/** Paket akun yang berlaku sekarang: Juragan (aktif, termasuk masa tenggang) atau Gratis. */
export const juraganNow = () => {
  const p = session()?.plan;
  return !!p && isActive(p, Date.now());
};

/**
 * Lencana paket aktif. Juragan = emas gradasi + mahkota (kesan eksklusif); Gratis = netral.
 * `href` → lencana bisa diklik ke halaman Paket Juragan.
 */
export function PlanBadge(props: { href?: string; size?: 'sm' | 'md' }) {
  const body = () => (
    <Show
      when={juraganNow()}
      fallback={<span class={`plan-badge free ${props.size ?? 'sm'}`}>Paket Gratis</span>}
    >
      <span class={`plan-badge juragan ${props.size ?? 'sm'}`}>
        <Icon name="workspacePremiumFilled" size={props.size === 'md' ? 18 : 15} />
        <span>JURAGAN</span>
      </span>
    </Show>
  );
  return (
    <Show when={props.href} fallback={body()}>
      <A href={props.href!} class="plan-badge-link" title={juraganNow() ? 'Paket Juragan aktif' : 'Upgrade ke Paket Juragan'}>
        {body()}
      </A>
    </Show>
  );
}
