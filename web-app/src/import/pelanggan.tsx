import { fmtDate } from '../lib/format';
import { importCustomers } from '../manage/repo';
import { CUSTOMER_FIELDS, hasDebtColumn, knownFrom, planCustomers, type CustomerField, type CustomerItem, type KnownCustomers } from './customers';
import { ImportDialog, type ImportKind } from './dialog';
import templateUrl from './template-impor-pelanggan.xlsx?url&no-inline';

const kind: ImportKind<CustomerField, CustomerItem, KnownCustomers<string>> = {
  noun: 'pelanggan',
  place: 'daftar pelanggan',
  template: { url: templateUrl, file: 'Template Impor Pelanggan Sirko.xlsx' },
  fields: CUSTOMER_FIELDS,
  empty: knownFrom([]),
  existing: async (d) => knownFrom(await d.t('customers').toArray()),
  plan: (rows, layout, ex) => planCustomers(rows, layout, ex),
  save: importCustomers,
  detail: (i) => [i.address, i.birthdate !== null ? `lahir ${fmtDate(i.birthdate)}` : '', i.note].filter(Boolean).join(' · '),
  side: (i) => <span>{i.phone ?? '—'}</span>,
  notice: (_, rows, layout) => (hasDebtColumn(rows, layout.header) ? 'Kolom hutang di file ini tidak ikut diimpor. Hutang di Sirko dicatat dari nota kasbon di Kasir.' : ''),
};

/** Pelanggan → Impor. */
export default function ImportPelanggan(props: { onClose: () => void }) {
  return <ImportDialog kind={kind} onClose={props.onClose} />;
}
