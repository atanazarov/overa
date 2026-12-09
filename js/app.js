import { initializeCalendar } from './calendar.js';
import { initializeWeather } from './weather.js';
import { initializeRates } from './rates.js';
import { initializeAuth } from './auth.js';

function initializeApp() {
  initializeCalendar();
  initializeWeather();
  initializeRates();
  initializeAuth();
}

document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
