import { initializeCalendar } from './calendar.js';
import { initializeWeather } from './weather.js';
import { initializeAuth } from './auth.js';
import { initializeAdminDashboard } from './admin.js';

function initializeApp() {
  initializeCalendar();
  initializeWeather();
  initializeAuth();
  initializeAdminDashboard();
}

document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
