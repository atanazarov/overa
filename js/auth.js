export function initializeAuth() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  const inputs = [...form.querySelectorAll('.pin-digit')];
  const message = document.getElementById('loginMessage');

  inputs.forEach((input, index) => {
    input.addEventListener('input', () => {
      input.value = input.value.replace(/[^0-9]/g, '').slice(-1);
      if (input.value && index < inputs.length - 1) inputs[index + 1].focus();
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && !input.value && index > 0) {
        inputs[index - 1].focus();
      }
    });

    input.addEventListener('paste', (event) => {
      event.preventDefault();
      const pasted = event.clipboardData.getData('text')
        .replace(/[^0-9]/g, '').slice(0, inputs.length);
      pasted.split('').forEach((digit, digitIndex) => {
        if (inputs[digitIndex]) inputs[digitIndex].value = digit;
      });
      inputs[Math.min(pasted.length, inputs.length - 1)]?.focus();
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    message.textContent =
      'Admin autentifikatsiyasi serverga ulanmagan. Hozircha kirish o‘chirilgan.';
    inputs.forEach((input) => { input.value = ''; });
    inputs[0]?.focus();
  });
}
