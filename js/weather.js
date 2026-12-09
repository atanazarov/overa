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

export function getWeatherLabel(code) {
  return WEATHER_LABELS[code] || ['O‘zgaruvchan', '🌤️'];
}

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export async function loadWeather() {
  try {
    const placeData = await fetchJson(
      'https://geocoding-api.open-meteo.com/v1/search?name=Xiva&count=1&language=uz&format=json'
    );
    const place = placeData.results?.[0];
    if (!place) throw new Error('Shahar topilmadi');

    const weatherData = await fetchJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,surface_pressure&timezone=Asia%2FTashkent`
    );
    const current = weatherData.current;
    if (!current) throw new Error('Ob-havo ma’lumoti mavjud emas');

    const [label, icon] = getWeatherLabel(current.weather_code);

    document.getElementById('city').textContent = place.name;
    document.getElementById('temperature').textContent =
      `${Math.round(current.temperature_2m)}°C`;
    document.getElementById('condition').textContent = label;
    document.getElementById('weatherIcon').textContent = icon;
    document.getElementById('humidity').textContent =
      `${current.relative_humidity_2m}%`;
    document.getElementById('wind').textContent =
      `${Math.round(current.wind_speed_10m)} km/soat`;
    document.getElementById('pressure').textContent =
      `${Math.round(current.surface_pressure)} hPa`;
  } catch (error) {
    document.getElementById('condition').textContent =
      'Ob-havo ma’lumoti hozircha mavjud emas';
    document.getElementById('temperature').textContent = '—°C';
    console.error('Ob-havoni yuklashda xatolik:', error);
  }
}

export function initializeWeather() {
  if (document.getElementById('temperature')) loadWeather();
}
