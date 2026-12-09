const MONTHS_UZ = [
  'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
  'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'
];

const DAYS_UZ = [
  'Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba',
  'Payshanba', 'Juma', 'Shanba'
];

export function getCalendarDays(year, month) {
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ];
}

function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent =
    now.toLocaleTimeString('en-GB', { hour12: false });
  document.getElementById('today').textContent =
    `${DAYS_UZ[now.getDay()]}, ${now.getDate()}-${MONTHS_UZ[now.getMonth()]}, ${now.getFullYear()}`;
}

export function renderCalendar(visibleMonth = new Date()) {
  const grid = document.getElementById('calendarGrid');
  if (!grid) return;

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const today = new Date();

  document.getElementById('monthLabel').textContent =
    `${MONTHS_UZ[month]} ${year}`;
  grid.querySelectorAll('.day').forEach((day) => day.remove());

  getCalendarDays(year, month).forEach((day, index) => {
    const element = document.createElement('div');
    const weekday = index % 7;
    element.className = day === null
      ? 'day empty'
      : `day${weekday >= 5 ? ' weekend' : ''}`;

    if (day !== null) {
      if (
        day === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear()
      ) {
        element.classList.add('today');
      }
      element.textContent = String(day);
    }

    grid.append(element);
  });
}

export function initializeCalendar() {
  let visibleMonth = new Date();
  const previous = document.getElementById('prevMonth');
  const next = document.getElementById('nextMonth');

  if (!previous || !next) return;

  updateClock();
  renderCalendar(visibleMonth);
  window.setInterval(updateClock, 1000);

  previous.addEventListener('click', () => {
    visibleMonth = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth() - 1,
      1
    );
    renderCalendar(visibleMonth);
  });

  next.addEventListener('click', () => {
    visibleMonth = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth() + 1,
      1
    );
    renderCalendar(visibleMonth);
  });
}
