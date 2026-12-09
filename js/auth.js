export function initializeAuth() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  // Client-side PIN checks are not an authentication boundary.
  // Keep the controls disabled until a server-side auth provider is added.
  form.querySelectorAll('input, button').forEach((control) => {
    control.disabled = true;
  });

  const message = document.getElementById('loginMessage');
  if (message) {
    message.textContent =
      'Server autentifikatsiyasi ulanmaguncha admin panelga kirish o‘chirilgan.';
  }
}
