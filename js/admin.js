export function initializeAdminDashboard() {
  const dashboard = document.getElementById('adminDashboard');
  if (!dashboard) return { show() {}, hide() {} };

  const toast = document.getElementById('adminToast');

  dashboard.querySelectorAll('[data-admin-placeholder]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!toast) return;
      toast.textContent = `${button.dataset.adminPlaceholder}: bu bo‘lim keyingi bosqichda ulanadi.`;
      toast.hidden = false;
    });
  });

  const show = () => {
    document.querySelector('.content-grid')?.setAttribute('hidden', '');
    document.querySelector('.hero')?.setAttribute('hidden', '');
    dashboard.hidden = false;
  };

  const hide = () => {
    dashboard.hidden = true;
    document.querySelector('.content-grid')?.removeAttribute('hidden');
    document.querySelector('.hero')?.removeAttribute('hidden');
  };

  return { show, hide };
}
