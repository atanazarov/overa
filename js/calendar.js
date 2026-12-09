const MONTHS_UZ = [
  'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
  'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'
];

const DAYS_UZ = [
  'Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba',
  'Payshanba', 'Juma', 'Shanba'
];

const clockFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23'
});

export function getCalendarDays(year, month) {
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ];
}

function updateClock(clockElement, dateElement) {
  const now = new Date();
  clockElement.textContent = clockFormatter.format(now);

  const dateKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  if (dateElement.dataset.dateKey === dateKey) return;

  dateElement.dataset.dateKey = dateKey;
  dateElement.textContent =
    `${DAYS_UZ[now.getDay()]}, ${now.getDate()}-${MONTHS_UZ[now.getMonth()]}, ${now.getFullYear()}`;
}

export function renderCalendar(visibleMonth = new Date()) {
  const grid = document.getElementById('calendarGrid');
  const monthLabel = document.getElementById('monthLabel');
  if (!grid || !monthLabel) return;

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const today = new Date();

  monthLabel.textContent = `${MONTHS_UZ[month]} ${year}`;
  grid.querySelectorAll('.day').forEach((day) => day.remove());

  const fragment = document.createDocumentFragment();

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

    fragment.append(element);
  });

  grid.append(fragment);
}

export function initializeCalendar() {
  const clock = document.getElementById('clock');
  const date = document.getElementById('today');
  const previous = document.getElementById('prevMonth');
  const next = document.getElementById('nextMonth');

  if (!clock || !date || !previous || !next) return;

  let visibleMonth = new Date();
  const updateTime = () => updateClock(clock, date);

  updateTime();
  renderCalendar(visibleMonth);
  window.setInterval(updateTime, 1000);

  previous.addEventListener('click', () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
    renderCalendar(visibleMonth);
  });

  next.addEventListener('click', () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
    renderCalendar(visibleMonth);
  });
}
