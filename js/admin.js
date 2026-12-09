export function initializeAdminDashboard() {
  const dashboard = document.getElementById('adminDashboard');
  const content = document.querySelector('.content-grid');
  const hero = document.querySelector('.hero');
  const toast = document.getElementById('adminToast');

  if (!dashboard) {
    return { show() {}, hide() {} };
  }

  dashboard.addEventListener('click', (event) => {
    const button = event.target.closest('[data-admin-placeholder]');
    if (!button || !dashboard.contains(button) || !toast) return;

    toast.textContent =
      `${button.dataset.adminPlaceholder}: bu bo‘lim keyingi bosqichda ulanadi.`;
    toast.hidden = false;
  });

  return {
    show() {
      if (content) content.hidden = true;
      if (hero) hero.hidden = true;
      dashboard.hidden = false;
    },
    hide() {
      dashboard.hidden = true;
      if (content) content.hidden = false;
      if (hero) hero.hidden = false;
    }
  };
}
