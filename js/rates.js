const RATE_META = {
  USD: { code: 'USD', unit: 'UZS' },
  GOLD: { code: 'OLTIN', unit: 'UZS / 1 g' },
  BTC: { code: 'BTC', unit: 'USD' }
};

const PERIOD_DAYS = { DAY: 1, WEEK: 7, MONTH: 30, YEAR: 365 };
const state = { currency: 'USD', period: 'DAY', rateRequestId: 0, historyRequestId: 0 };

export function parseCbuRate(data, currency = 'USD') {
  const entry = Array.isArray(data)
    ? data.find((item) => item.Ccy === currency)
    : data;
  const rate = Number(entry?.Rate);

  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error(`${currency} kursi topilmadi yoki noto‘g‘ri`);
  }

  return rate;
}

export function parseGoldPricePerGram(cells) {
  const fiveGramPrice = Number(String(cells?.[1] ?? '').replace(/[^0-9]/g, ''));

  if (!Number.isFinite(fiveGramPrice) || fiveGramPrice <= 0) {
    throw new Error('5 gramm oltin narxi topilmadi');
  }

  return Math.round(fiveGramPrice / 5);
}

function updateRatesClock() {
  const now = new Date();
  document.getElementById('ratesDate').textContent =
    now.toLocaleDateString('uz-UZ', { day: '2-digit', month: 'long', year: 'numeric' });
  document.getElementById('ratesClock').textContent =
    now.toLocaleTimeString('en-GB', { hour12: false });
}

async function fetchWithFallback(url) {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response;
  } catch (directError) {
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    const proxyResponse = await fetch(proxyUrl, { cache: 'no-store' });
    if (!proxyResponse.ok) throw directError;
    return proxyResponse;
  }
}

function drawRateChart(values) {
  const target = document.getElementById('rateChart');
  const numbers = values.map(Number).filter(Number.isFinite);

  if (numbers.length < 2) {
    target.replaceChildren();
    return;
  }

  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  const span = max - min || 1;
  const points = numbers.map((value, index) => {
    const x = (index / (numbers.length - 1)) * 320;
    const y = 78 - ((value - min) / span) * 68;
    return `${x},${y}`;
  }).join(' ');

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 320 88');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Kurs grafigi');

  const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  line.setAttribute('points', points);
  svg.append(line);
  target.replaceChildren(svg);
}

async function loadSelectedRate() {
  const currency = state.currency;
  const requestId = ++state.rateRequestId;
  const meta = RATE_META[currency];

  document.getElementById('selectedCode').textContent = meta.code;
  document.getElementById('selectedUnit').textContent = meta.unit;
  document.getElementById('selectedRate').textContent = 'Yuklanmoqda…';

  try {
    let displayValue;

    if (currency === 'USD') {
      const response = await fetchWithFallback(
        'https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/'
      );
      const data = await response.json();
      displayValue = parseCbuRate(data, 'USD').toLocaleString('uz-UZ');
    } else if (currency === 'BTC') {
      const response = await fetchWithFallback(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd'
      );
      const data = await response.json();
      if (!Number.isFinite(Number(data?.bitcoin?.usd))) throw new Error('BTC kursi topilmadi');
      displayValue = Number(data.bitcoin.usd).toLocaleString('en-US', {
        maximumFractionDigits: 2
      });
    } else {
      const response = await fetchWithFallback(
        'https://cbu.uz/uz/banknotes-coins/gold-bars/prices/'
      );
      const html = await response.text();
      const documentPage = new DOMParser().parseFromString(html, 'text/html');
      const row = [...documentPage.querySelectorAll('tr')].find((item) =>
        /5\s*gramm/i.test(item.textContent)
      );
      const cells = row
        ? [...row.querySelectorAll('td, th')].map((cell) => cell.textContent)
        : [];
      displayValue = parseGoldPricePerGram(cells).toLocaleString('uz-UZ');
    }

    if (requestId === state.rateRequestId) {
      document.getElementById('selectedRate').textContent = displayValue;
    }
  } catch (error) {
    if (requestId === state.rateRequestId) {
      document.getElementById('selectedRate').textContent = 'Ma’lumot yuklanmadi';
    }
    console.error('Valyuta kursini yuklash xatosi:', currency, error);
  }
}

function getDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
}

async function loadUsdHistory(days, requestId) {
  const today = new Date();
  const sampleCount = Math.min(days, 24);
  const dates = Array.from({ length: sampleCount }, (_, index) => {
    const ago = days - 1 - Math.round(index * (days - 1) / Math.max(sampleCount - 1, 1));
    const date = new Date(today);
    date.setDate(date.getDate() - ago);
    return getDateKey(date);
  });

  const results = await Promise.all(dates.map(async (dateKey) => {
    try {
      const response = await fetchWithFallback(
        `https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/${dateKey}/`
      );
      if (!response.ok) return null;
      const data = await response.json();
      return parseCbuRate(data, 'USD');
    } catch {
      return null;
    }
  }));

  if (requestId === state.historyRequestId) {
    drawRateChart(results.filter((value) => value !== null));
  }
}

async function loadPeriodHistory() {
  const requestId = ++state.historyRequestId;
  const days = PERIOD_DAYS[state.period];

  if (state.currency === 'GOLD') {
    document.getElementById('rateChart').replaceChildren();
    return;
  }

  try {
    if (state.currency === 'BTC') {
      const response = await fetch(
        `https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=${days}`
      );
      if (!response.ok) throw new Error('BTC tarixi yuklanmadi');
      const data = await response.json();
      if (requestId === state.historyRequestId) {
        drawRateChart((data.prices || []).map((item) => item[1]));
      }
      return;
    }

    await loadUsdHistory(days, requestId);
  } catch (error) {
    if (requestId === state.historyRequestId) {
      document.getElementById('rateChart').replaceChildren();
    }
    console.error('Tarixiy kursni yuklash xatosi:', error);
  }
}

export function initializeRates() {
  const dashboard = document.getElementById('ratesDashboard');
  const openButton = document.getElementById('openRates');
  const closeButton = document.getElementById('closeRates');
  if (!dashboard || !openButton || !closeButton) return;

  let clockInterval;

  function openRates() {
    dashboard.hidden = false;
    document.body.classList.add('rates-mode');
    updateRatesClock();
    window.clearInterval(clockInterval);
    clockInterval = window.setInterval(updateRatesClock, 1000);
    loadSelectedRate();
    loadPeriodHistory();
    closeButton.focus();
  }

  function closeRates() {
    dashboard.hidden = true;
    document.body.classList.remove('rates-mode');
    window.clearInterval(clockInterval);
    openButton.focus();
  }

  openButton.addEventListener('click', openRates);
  closeButton.addEventListener('click', closeRates);

  document.querySelectorAll('.currency-option').forEach((button) => {
    button.addEventListener('click', () => {
      if (!RATE_META[button.dataset.currency]) return;
      state.currency = button.dataset.currency;
      document.querySelectorAll('.currency-option').forEach((item) => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
      loadSelectedRate();
      loadPeriodHistory();
    });
  });

  document.querySelectorAll('.period-option').forEach((button) => {
    button.addEventListener('click', () => {
      if (!PERIOD_DAYS[button.dataset.period]) return;
      state.period = button.dataset.period;
      document.querySelectorAll('.period-option').forEach((item) => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
      loadPeriodHistory();
    });
  });

  document.querySelectorAll('.currency-option, .period-option').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.classList.contains('active')));
  });
}
