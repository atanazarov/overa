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
  setInterval(updateRatesClock, 1000);
  loadSelectedRate();
  loadPeriodHistory();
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

const rateState = { currency: 'USD', period: 'DAY', requestId: 0 };
const rateMeta = {
  USD: { code: 'USD', unit: 'UZS' },
  GOLD: { code: 'OLTIN', unit: 'UZS / 1 g' },
  BTC: { code: 'BTC', unit: 'USD' }
};

function updateRatesClock() {
  const now = new Date();
  $('ratesDate').textContent = now.toLocaleDateString('uz-UZ', { day: '2-digit', month: 'long', year: 'numeric' });
  $('ratesClock').textContent = now.toLocaleTimeString('en-GB', { hour12: false });
}

function setRateDisplay(value) {
  $('selectedRate').textContent = value;
}

async function fetchWithFallback(url) {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response;
  } catch (directError) {
    const proxy = 'https://api.allorigins.win/raw?url=' + encodeURIComponent(url);
    const response = await fetch(proxy, { cache: 'no-store' });
    if (!response.ok) throw directError;
    return response;
  }
}

async function loadSelectedRate() {
  const currency = rateState.currency;
  const requestId = ++rateState.requestId;
  const meta = rateMeta[currency];
  $('selectedCode').textContent = meta.code;
  $('selectedUnit').textContent = meta.unit;
  setRateDisplay('Yuklanmoqda…');

  try {
    let displayValue;
    if (currency === 'USD') {
      const response = await fetchWithFallback('https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/');
      const data = await response.json();
      const usd = Array.isArray(data) ? data.find((item) => item.Ccy === 'USD') : data;
      if (!usd || !Number.isFinite(Number(usd.Rate))) throw new Error('USD rate missing');
      displayValue = Number(usd.Rate).toLocaleString('uz-UZ');
    } else if (currency === 'BTC') {
      const response = await fetchWithFallback('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd');
      const data = await response.json();
      if (!Number.isFinite(Number(data?.bitcoin?.usd))) throw new Error('BTC rate missing');
      displayValue = Number(data.bitcoin.usd).toLocaleString('en-US', { maximumFractionDigits: 2 });
    } else {
      const response = await fetchWithFallback('https://cbu.uz/uz/banknotes-coins/gold-bars/prices/');
      const page = await response.text();
      const doc = new DOMParser().parseFromString(page, 'text/html');
      const row = [...doc.querySelectorAll('tr')].find((item) => /5\\s*gramm/i.test(item.textContent));
      if (!row) throw new Error('Gold 5g row missing');
      const cells = [...row.querySelectorAll('td, th')];
      const priceText = cells[1]?.textContent || '';
      const price = Number(priceText.replace(/[^0-9]/g, ''));
      if (!Number.isFinite(price) || price <= 0) throw new Error('Gold price missing');
      displayValue = Math.round(price / 5).toLocaleString('uz-UZ');
    }
    if (requestId === rateState.requestId) setRateDisplay(displayValue);
  } catch (error) {
    if (requestId === rateState.requestId) setRateDisplay('Ma’lumot yuklanmadi');
    console.error('Valyuta kursini yuklash xatosi:', currency, error);
  }
}
document.querySelectorAll('.currency-option').forEach((button) => {
  button.addEventListener('click', () => {
    rateState.currency = button.dataset.currency;
    document.querySelectorAll('.currency-option').forEach((item) => item.classList.toggle('active', item === button));
    loadSelectedRate();
    loadPeriodHistory();
  });
});
document.querySelectorAll('.period-option').forEach((button) => {
  button.addEventListener('click', () => {
    rateState.period = button.dataset.period;
    document.querySelectorAll('.period-option').forEach((item) => item.classList.toggle('active', item === button));
    loadPeriodHistory();
  });
});

const periodDays = { DAY: 1, WEEK: 7, MONTH: 30, YEAR: 365 };
function drawRateChart(values) {
  const target = $('rateChart');
  if (!values || values.length < 2) { target.innerHTML = ''; return; }
  const nums = values.map(Number).filter(Number.isFinite);
  if (nums.length < 2) { target.innerHTML = ''; return; }
  const min = Math.min(...nums), max = Math.max(...nums), span = max - min || 1;
  const points = nums.map((v, i) => `${(i/(nums.length-1))*320},${78-((v-min)/span)*68}`).join(' ');
  target.innerHTML = `<svg viewBox="0 0 320 88" role="img" aria-label="Kurs grafigi"><polyline points="${points}"></polyline></svg>`;
}
async function loadPeriodHistory() {
  const days = periodDays[rateState.period];
  if (rateState.currency === 'GOLD') {
    $('rateChart').innerHTML = '';
    return;
  }
  try {
    if (rateState.currency === 'BTC') {
      const response = await fetch(`https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=${days}`);
      if (!response.ok) throw new Error('BTC history');
      const data = await response.json();
      drawRateChart(data.prices.map((item) => item[1]));
    } else {
      const today = new Date();
      const values = [];
      const step = days === 1 ? 1 : Math.max(1, Math.floor(days / 24));
      for (let ago = days - 1; ago >= 0; ago -= step) {
        const date = new Date(today);
        date.setDate(date.getDate() - ago);
        const dateKey = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
        const response = await fetch(`https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/${dateKey}/`);
        if (!response.ok) continue;
        const data = await response.json();
        if (data[0]?.Rate) values.push(Number(data[0].Rate));
      }
      drawRateChart(values);
    }
  } catch {
    $('rateChart').innerHTML = '';
  }
}
