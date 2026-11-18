/** Contact form: client-side validation, then JSON POST to FormSubmit's AJAX endpoint. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initForm() {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const label = button.textContent ?? '';
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;

  const check = (el: HTMLInputElement | HTMLTextAreaElement, ok: boolean) => {
    const err = document.getElementById(`${el.id}-err`);
    el.setAttribute('aria-invalid', String(!ok));
    if (err) {
      err.textContent = ok ? '' : (err.dataset.err ?? '');
      err.hidden = ok;
    }
    return ok;
  };
  const validate = () => {
    const name = field('name');
    const email = field('email');
    const message = field('message');
    const results = [
      check(name, name.value.trim().length > 0),
      check(email, EMAIL.test(email.value.trim())),
      check(message, message.value.trim().length > 0),
    ];
    const firstBad = [name, email, message][results.indexOf(false)];
    firstBad?.focus();
    return results.every(Boolean);
  };

  // re-validate a field once the visitor fixes it
  ['name', 'email', 'message'].forEach((n) => {
    const el = field(n);
    el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') {
        check(el, n === 'email' ? EMAIL.test(el.value.trim()) : el.value.trim().length > 0);
      }
    });
  });

  const setStatus = (text: string, kind: '' | 'ok' | 'bad') => {
    status.textContent = text;
    status.classList.toggle('ok', kind === 'ok');
    status.classList.toggle('bad', kind === 'bad');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('', '');
    if (!validate()) return;

    // honeypot filled: pretend success, send nothing
    if (field('_honey').value) {
      form.reset();
      setStatus(form.dataset.msgSent!, 'ok');
      return;
    }

    button.disabled = true;
    button.textContent = form.dataset.msgSending!;
    try {
      const res = await fetch(form.dataset.endpoint!, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: field('name').value.trim(),
          email: field('email').value.trim(),
          subject: field('subject').value.trim(),
          message: field('message').value.trim(),
          _honey: '',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false || data.success === 'false') throw new Error('send failed');
      form.reset();
      form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
      setStatus(form.dataset.msgSent!, 'ok');
    } catch {
      setStatus(form.dataset.msgError!, 'bad');
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}
