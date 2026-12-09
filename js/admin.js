export function initializeAdminDashboard() {
  const dashboard = document.getElementById('adminDashboard');
  if (!dashboard) return;

  const toast = document.getElementById('adminToast');
  const exitButton = document.getElementById('adminExit');

  dashboard.querySelectorAll('[data-admin-placeholder]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!toast) return;
      toast.textContent = `${button.dataset.adminPlaceholder}: bu bo‘lim keyingi bosqichda ulanadi.`;
      toast.hidden = false;
    });
  });

  exitButton?.addEventListener('click', () => {
    dashboard.hidden = true;
    document.querySelector('.content-grid')?.removeAttribute('hidden');
    document.querySelector('.hero')?.removeAttribute('hidden');
  });
}
