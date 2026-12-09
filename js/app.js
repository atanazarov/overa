import { initializeCalendar } from './calendar.js';
import { initializeWeather } from './weather.js';
import { initializeAuth } from './auth.js';

function initializeApp() {
  initializeCalendar();
  initializeWeather();
  initializeAuth();
}

document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
