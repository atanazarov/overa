const WEATHER_LABELS = {
  0: ['Ochiq havo', '☀️'],
  1: ['Asosan ochiq', '🌤️'],
  2: ['Qisman bulutli', '⛅'],
  3: ['Bulutli', '☁️'],
  45: ['Tuman', '🌫️'],
  48: ['Tuman', '🌫️'],
  51: ['Mayda yomg‘ir', '🌦️'],
  53: ['Yomg‘ir', '🌦️'],
  55: ['Kuchli yomg‘ir', '🌧️'],
  56: ['Muzlaydigan yomg‘ir', '🌧️'],
  57: ['Muzlaydigan yomg‘ir', '🌧️'],
  61: ['Yengil yomg‘ir', '🌦️'],
  63: ['Yomg‘ir', '🌧️'],
  65: ['Kuchli yomg‘ir', '🌧️'],
  66: ['Muzlaydigan yomg‘ir', '🌧️'],
  67: ['Kuchli muzlaydigan yomg‘ir', '🌧️'],
  71: ['Qor', '🌨️'],
  73: ['Qor', '❄️'],
  75: ['Kuchli qor', '❄️'],
  77: ['Qor donachalari', '🌨️'],
  80: ['Jala', '🌦️'],
  81: ['Jala', '🌧️'],
  82: ['Kuchli jala', '🌧️'],
  85: ['Qor jala', '🌨️'],
  86: ['Kuchli qor jala', '❄️'],
  95: ['Momaqaldiroq', '⛈️'],
  96: ['Do‘l bilan momaqaldiroq', '⛈️'],
  99: ['Kuchli do‘l bilan momaqaldiroq', '⛈️']
};

const PLACE_CACHE_KEY = 'overa.weather.place';
const WEATHER_CACHE_KEY = 'overa.weather.current';
const PLACE_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;
const WEATHER_CACHE_TTL = 10 * 60 * 1000;
const STALE_WEATHER_TTL = 6 * 60 * 60 * 1000;

export function getWeatherLabel(code) {
  return WEATHER_LABELS[code] || ['O‘zgaruvchan', '🌤️'];
}

function readCache(key, maxAge) {
  try {
    const cached = JSON.parse(localStorage.getItem(key));
    if (!cached || Date.now() - cached.savedAt > maxAge) return null;
    return cached.data;
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    // Weather remains usable when browser storage is unavailable.
  }
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function renderWeather(place, current) {
  const [label, icon] = getWeatherLabel(current.weather_code);
  document.getElementById('city').textContent = place.name;
  document.getElementById('temperature').textContent = `${Math.round(current.temperature_2m)}°C`;
  document.getElementById('condition').textContent = label;
  document.getElementById('weatherIcon').textContent = icon;
  document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
  document.getElementById('wind').textContent = `${Math.round(current.wind_speed_10m)} km/soat`;
  document.getElementById('pressure').textContent = `${Math.round(current.surface_pressure)} hPa`;
}

async function getPlace() {
  const cachedPlace = readCache(PLACE_CACHE_KEY, PLACE_CACHE_TTL);
  if (cachedPlace) return cachedPlace;

  const params = new URLSearchParams({
    name: 'Xiva',
    count: '1',
    language: 'uz',
    format: 'json'
  });
  const data = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
  const place = data.results?.[0];

  if (!place || !Number.isFinite(place.latitude) || !Number.isFinite(place.longitude)) {
    throw new Error('Shahar koordinatalari topilmadi');
  }

  const result = { name: place.name || 'Xiva', latitude: place.latitude, longitude: place.longitude };
  writeCache(PLACE_CACHE_KEY, result);
  return result;
}

export async function loadWeather() {
  const freshWeather = readCache(WEATHER_CACHE_KEY, WEATHER_CACHE_TTL);
  const cachedWeather = freshWeather || readCache(WEATHER_CACHE_KEY, STALE_WEATHER_TTL);
  const cachedPlace = readCache(PLACE_CACHE_KEY, PLACE_CACHE_TTL);

  if (cachedWeather && cachedPlace) renderWeather(cachedPlace, cachedWeather);

  try {
    const place = await getPlace();
    const params = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,surface_pressure',
      timezone: 'Asia/Tashkent'
    });
    const data = await fetchJson(`https://api.open-meteo.com/v1/forecast?${params}`);

    if (!data.current) throw new Error('Ob-havo ma’lumoti mavjud emas');

    writeCache(WEATHER_CACHE_KEY, data.current);
    renderWeather(place, data.current);
  } catch (error) {
    if (!cachedWeather) {
      document.getElementById('condition').textContent = 'Ob-havo ma’lumoti hozircha mavjud emas';
      document.getElementById('temperature').textContent = '—°C';
      document.getElementById('humidity').textContent = '—';
      document.getElementById('wind').textContent = '—';
      document.getElementById('pressure').textContent = '—';
    }
    console.warn('Ob-havoni yangilash imkonsiz:', error);
  }
}

export function initializeWeather() {
  if (document.getElementById('temperature')) void loadWeather();
}
