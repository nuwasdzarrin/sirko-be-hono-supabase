/**
 * Pesan isian wajib berbahasa Indonesia, tampil di bawah kolomnya (bukan gelembung browser yang
 * bahasanya ikut browser & bisa tertutup bar atas). Berlaku untuk semua form: cukup pasang sekali.
 */
type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function fieldMessage(v: Pick<ValidityState, 'valueMissing' | 'typeMismatch' | 'tooShort' | 'patternMismatch' | 'rangeUnderflow' | 'rangeOverflow'>, label: string, minLength = 0): string {
  const name = label.replace(/\s*\(.*\)\s*$/, '').trim() || 'Kolom ini';
  if (v.valueMissing) return `${name} wajib diisi.`;
  if (v.tooShort) return `${name} minimal ${minLength} karakter.`;
  return `${name} belum benar.`;
}

const labelOf = (el: Field) => el.labels?.[0]?.textContent ?? el.getAttribute('aria-label') ?? '';

function clear(el: Element) {
  el.removeAttribute('aria-invalid');
  const id = el.getAttribute('aria-describedby');
  if (id?.startsWith('galat-')) {
    document.getElementById(id)?.remove();
    el.removeAttribute('aria-describedby');
  }
}

let seq = 0;
export function installValidation(doc: Document = document): void {
  doc.addEventListener('invalid', (e) => {
    const el = e.target as Field;
    e.preventDefault();
    clear(el);
    const p = doc.createElement('p');
    p.className = 'field-err';
    p.id = `galat-${++seq}`;
    p.setAttribute('role', 'alert');
    p.textContent = fieldMessage(el.validity, labelOf(el), 'minLength' in el ? el.minLength : 0);
    (el.closest('.field, .row-btns') ?? el.parentElement)?.append(p);
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', p.id);
    if (el.form?.querySelector(':invalid:not(fieldset)') === el) {
      el.focus({ preventScroll: true });
      (el.closest('.field') ?? el).scrollIntoView({ block: 'center' });
    }
  }, true);
  doc.addEventListener('input', (e) => clear(e.target as Element), true);
}
