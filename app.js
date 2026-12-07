const $ = (id) => document.getElementById(id);

const uzMonths = [
  'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
  'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'
];
const uzDays = [
  'Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba',
  'Payshanba', 'Juma', 'Shanba'
];

function updateClock() {
  const now = new Date();
  $('clock').textContent = now.toLocaleTimeString('en-GB', { hour12: false });
  $('today').textContent =
    `${uzDays[now.getDay()]}, ${now.getDate()}-${uzMonths[now.getMonth()]}, ${now.getFullYear()}`;
}

let visibleMonth = new Date();

function renderCalendar() {
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const grid = $('calendarGrid');
  const now = new Date();

  $('monthLabel').textContent = `${uzMonths[month]} ${year}`;
  grid.querySelectorAll('.day').forEach((day) => day.remove());

  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i += 1) {
    const emptyDay = document.createElement('div');
    emptyDay.className = 'day empty';
    grid.append(emptyDay);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const weekday = (firstDay + day - 1) % 7;
    const element = document.createElement('div');

    element.className = `day${weekday >= 5 ? ' weekend' : ''}`;
    if (
      day === now.getDate() &&
      month === now.getMonth() &&
      year === now.getFullYear()
    ) {
      element.classList.add('today');
    }

    element.textContent = day;
    grid.append(element);
  }
}

$('prevMonth').addEventListener('click', () => {
  visibleMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() - 1,
    1
  );
  renderCalendar();
});

$('nextMonth').addEventListener('click', () => {
  visibleMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    1
  );
  renderCalendar();
});

const pinInputs = [...document.querySelectorAll('.pin-digit')];

pinInputs.forEach((input, index) => {
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9]/g, '').slice(-1);
    if (input.value && index < pinInputs.length - 1) {
      pinInputs[index + 1].focus();
    }
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Backspace' && !input.value && index > 0) {
      pinInputs[index - 1].focus();
    }
  });

  input.addEventListener('paste', (event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 4);
    pasted.split('').forEach((digit, digitIndex) => {
      if (pinInputs[digitIndex]) pinInputs[digitIndex].value = digit;
    });
    pinInputs[Math.min(pasted.length, pinInputs.length - 1)].focus();
  });
});

$('loginForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const enteredPin = pinInputs.map((input) => input.value).join('');
  if (enteredPin !== '7378') {
    $('loginMessage').textContent = 'PIN-kod noto‘g‘ri';
    pinInputs.forEach((input) => { input.value = ''; });
    pinInputs[0].focus();
    return;
  }
  document.querySelector('.hero').hidden = true;
  document.querySelector('.content-grid').hidden = true;
  document.querySelector('.footer').hidden = true;
  $('ratesDashboard').hidden = false;
  document.body.classList.add('rates-mode');
  updateRatesClock();
  loadSelectedRate();
});

async function loadWeather() {
  try {
    const geocodingResponse = await fetch(
      'https://geocoding-api.open-meteo.com/v1/search?name=Xiva&count=1&language=uz&format=json'
    );
    if (!geocodingResponse.ok) throw new Error('Geocoding request failed');

    const place = (await geocodingResponse.json()).results?.[0];
    if (!place) throw new Error('City not found');

    $('city').textContent = place.name;

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,surface_pressure&timezone=Asia%2FTashkent`
    );
    if (!weatherResponse.ok) throw new Error('Weather request failed');

    const current = (await weatherResponse.json()).current;
    const weatherLabels = {
      0: ['Ochiq havo', '☀️'],
      1: ['Asosan ochiq', '🌤️'],
      2: ['Qisman bulutli', '⛅'],
      3: ['Bulutli', '☁️'],
      45: ['Tuman', '🌫️'],
      48: ['Tuman', '🌫️'],
      51: ['Mayda yomg‘ir', '🌦️'],
      53: ['Yomg‘ir', '🌦️'],
      55: ['Kuchli yomg‘ir', '🌧️'],
      61: ['Yengil yomg‘ir', '🌦️'],
      63: ['Yomg‘ir', '🌧️'],
      65: ['Kuchli yomg‘ir', '🌧️'],
      71: ['Qor', '🌨️'],
      73: ['Qor', '❄️'],
      75: ['Kuchli qor', '❄️'],
      80: ['Jala', '🌦️'],
      81: ['Jala', '🌧️'],
      82: ['Kuchli jala', '🌧️'],
      95: ['Momaqaldiroq', '⛈️']
    };

    const [label, icon] =
      weatherLabels[current.weather_code] || ['O‘zgaruvchan', '🌤️'];

    $('temperature').textContent = `${Math.round(current.temperature_2m)}°C`;
    $('condition').textContent = label;
    $('weatherIcon').textContent = icon;
    $('humidity').textContent = `${current.relative_humidity_2m}%`;
    $('wind').textContent = `${Math.round(current.wind_speed_10m)} km/soat`;
    $('pressure').textContent = `${Math.round(current.surface_pressure)} hPa`;
  } catch {
    $('condition').textContent = 'Ob-havo ma’lumoti hozircha mavjud emas';
    $('temperature').textContent = '—°C';
  }
}

updateClock();
renderCalendar();
setInterval(updateClock, 1000);
loadWeather();

const rateState = { currency: 'USD', period: 'DAY' };
const rateMeta = {
  USD: { code: 'USD', source: 'Markaziy bank', unit: 'UZS', url: 'https://cbu.uz/uz/arkhiv-kursov-valyut/json/' },
  GOLD: { code: 'OLTIN', source: 'NBU', unit: 'UZS / 5 g', url: 'https://nbu.uz/jismoniy-shaxslar-omonatlar/nbudan-oltin-quymalari' },
  BTC: { code: 'BTC', source: 'CoinGecko', unit: 'USD', url: 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd' }
};
function updateRatesClock() {
  const now = new Date();
  $('ratesDate').textContent = now.toLocaleDateString('uz-UZ', { day: '2-digit', month: 'long', year: 'numeric' });
  $('ratesClock').textContent = now.toLocaleTimeString('en-GB', { hour12: false });
}
function setRateDisplay(value, updated) {
  $('selectedRate').textContent = value;
  $('rateUpdated').textContent = updated || '';
}
async function loadSelectedRate() {
  const meta = rateMeta[rateState.currency];
  $('selectedCode').textContent = meta.code;
  $('selectedUnit').textContent = meta.unit;
  $('rateSource').textContent = meta.source;
  setRateDisplay('Yuklanmoqda…', '');
  try {
    if (rateState.currency === 'USD') {
      const response = await fetch(meta.url);
      if (!response.ok) throw new Error('API');
      const rates = await response.json();
      const usd = rates.find((item) => item.Ccy === 'USD');
      if (!usd) throw new Error('USD topilmadi');
      setRateDisplay(Number(usd.Rate).toLocaleString('uz-UZ'), 'Yangilangan sana: ' + usd.Date);
    } else if (rateState.currency === 'BTC') {
      const response = await fetch(meta.url);
      if (!response.ok) throw new Error('API');
      const data = await response.json();
      setRateDisplay(Number(data.bitcoin.usd).toLocaleString('en-US', { maximumFractionDigits: 2 }), 'USD · CoinGecko');
    } else {
      const response = await fetch(meta.url);
      if (!response.ok) throw new Error('NBU');
      const page = await response.text();
      const clean = page.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\\s+/g, ' ');
      const match = clean.match(/5\\s*(?:gramm|грамм).*?(\\d[\\d ]{4,})/i);
      if (!match) throw new Error('NBU narxi topilmadi');
      setRateDisplay(match[1].trim(), 'NBU · 5 gramm');
    }
  } catch {
    setRateDisplay('Mavjud emas', 'Ma’lumot manbasiga ulanib bo‘lmadi');
  }
}
document.querySelectorAll('.currency-option').forEach((button) => {
  button.addEventListener('click', () => {
    rateState.currency = button.dataset.currency;
    document.querySelectorAll('.currency-option').forEach((item) => item.classList.toggle('active', item === button));
    loadSelectedRate();
  });
});
document.querySelectorAll('.period-option').forEach((button) => {
  button.addEventListener('click', () => {
    rateState.period = button.dataset.period;
    document.querySelectorAll('.period-option').forEach((item) => item.classList.toggle('active', item === button));
  });
});
