# Overa Dashboard

Responsive Uzbek-language dashboard built with semantic HTML, CSS and native JavaScript ES modules.

## Development

```bash
npm install
npm run lint
npm test
```

For local preview, serve the repository root with any static HTTP server. ES modules should not be opened through a `file://` URL.

## Admin panel

Admin panelga kirish 4 xonali doimiy PIN-kod orqali amalga oshadi. Hozirgi vaqtinchalik versiyada PIN frontend kodida tekshiriladi. GitHub Pages statik hosting bo‘lgani uchun bu usul xavfsiz autentifikatsiya hisoblanmaydi; sayt serverga ko‘chirilganda PIN tekshiruvini server tomoniga o‘tkazish kerak.

## Project structure

```text
overa/
├── css/
│   └── main.css
├── js/
│   ├── app.js
│   ├── auth.js
│   ├── admin.js
│   ├── calendar.js
│   └── weather.js
├── tests/
├── index.html
└── package.json
```

## External data

- Weather: Open-Meteo geocoding and forecast APIs.

Automated tests cover calendar date calculations and weather-code labels. External API availability and live browser rendering still require manual smoke testing.
