import { initializeCalendar } from './calendar.js';
import { initializeWeather } from './weather.js';
import { initializeAuth } from './auth.js';
import { initializeAdminDashboard } from './admin.js';

function initializeApp() {
  initializeCalendar();
  initializeWeather();
  const adminDashboard = initializeAdminDashboard();
  initializeAuth({
    onAuthenticated: adminDashboard.show,
    onSignedOut: adminDashboard.hide
  });
}

document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
