const ADMIN_PIN = '7378';

export function verifyAdminPin(pin) {
  return pin === ADMIN_PIN;
}

export function initializeAuth({ onAuthenticated, onSignedOut } = {}) {
  const form = document.getElementById('loginForm');
  if (!form) return;

  const inputs = [...form.querySelectorAll('.pin-digit')];
  const submitButton = form.querySelector('button[type="submit"]');
  const message = document.getElementById('loginMessage');

  if (inputs.length !== 4 || !submitButton || !message) return;

  const setMessage = (text, isError = false) => {
    message.textContent = text;
    message.classList.toggle('is-error', isError);
  };

  inputs.forEach((input, index) => {
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(-1);
      if (input.value && index < inputs.length - 1) inputs[index + 1].focus();
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && !input.value && index > 0) {
        inputs[index - 1].focus();
      }
    });

    input.addEventListener('paste', (event) => {
      const pasted = event.clipboardData?.getData('text').replace(/\D/g, '').slice(0, 4);
      if (!pasted) return;

      event.preventDefault();
      pasted.split('').forEach((digit, digitIndex) => {
        inputs[digitIndex].value = digit;
      });
      inputs[Math.min(pasted.length, inputs.length) - 1].focus();
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const pin = inputs.map((input) => input.value).join('');
    if (pin.length !== inputs.length) {
      setMessage('4 xonali PIN-kodni to‘liq kiriting.', true);
      return;
    }

    if (verifyAdminPin(pin)) {
      setMessage('Muvaffaqiyatli kirildi.');
      form.reset();
      onAuthenticated?.();
      return;
    }

    setMessage('PIN-kod noto‘g‘ri.', true);
    form.reset();
    inputs[0].focus();
  });

  document.getElementById('adminExit')?.addEventListener('click', () => {
    onSignedOut?.();
    setMessage('PIN-kodni kiriting.');
    inputs[0].focus();
  });
}
