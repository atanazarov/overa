const ADMIN_PIN = '7378';

export function initializeAuth({ onAuthenticated, onSignedOut } = {}) {
  const form = document.getElementById('loginForm');
  if (!form) return;

  const inputs = [...form.querySelectorAll('.pin-digit')];
  const submitButton = form.querySelector('button[type="submit"]');
  const message = document.getElementById('loginMessage');

  const setMessage = (text, isError = false) => {
    if (!message) return;
    message.textContent = text;
    message.classList.toggle('is-error', isError);
  };

  const setLoading = (loading) => {
    submitButton.disabled = loading;
    submitButton.textContent = loading ? 'Tekshirilmoqda...' : 'Admin panelga kirish';
  };

  inputs.forEach((input, index) => {
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\\D/g, '').slice(-1);
      if (input.value && index < inputs.length - 1) inputs[index + 1].focus();
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && !input.value && index > 0) {
        inputs[index - 1].focus();
      }
    });

    input.addEventListener('paste', (event) => {
      const pasted = event.clipboardData?.getData('text').replace(/\\D/g, '').slice(0, 4);
      if (!pasted) return;
      event.preventDefault();
      pasted.split('').forEach((digit, digitIndex) => {
        if (inputs[digitIndex]) inputs[digitIndex].value = digit;
      });
      inputs[Math.min(pasted.length, inputs.length) - 1]?.focus();
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const pin = inputs.map((input) => input.value).join('');
    if (pin.length !== 4) {
      setMessage('4 xonali PIN-kodni to‘liq kiriting.', true);
      return;
    }

    setLoading(true);
    if (pin === ADMIN_PIN) {
      setMessage('Muvaffaqiyatli kirildi.');
      form.reset();
      onAuthenticated?.();
    } else {
      setMessage('PIN-kod noto‘g‘ri.', true);
      inputs.forEach((input) => { input.value = ''; });
      inputs[0]?.focus();
    }
    setLoading(false);
  });

  document.getElementById('adminExit')?.addEventListener('click', () => {
    onSignedOut?.();
    setMessage('PIN-kodni kiriting.');
    inputs[0]?.focus();
  });

  inputs[0]?.focus();
}
