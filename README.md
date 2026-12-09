# Overa Dashboard

Responsive Uzbek-language dashboard built with semantic HTML, CSS and native JavaScript ES modules.

## Requirements

- Node.js 20 or newer
- npm

## Development

```bash
npm install
npm run lint
npm test
```

For local preview, serve the repository root with any static HTTP server. ES modules should not be opened through a `file://` URL.

## Project structure

```text
overa/
├── css/
│   └── main.css
├── js/
│   ├── app.js
│   ├── auth.js
│   ├── calendar.js
│   ├── rates.js
│   └── weather.js
├── tests/
│   └── calendar.test.js
├── index.html
├── eslint.config.js
└── package.json
```

## Security

The previous hard-coded client-side PIN has been removed. A PIN embedded in browser JavaScript is public and cannot protect admin functionality. The admin form is intentionally disabled until a real server-side authentication provider is connected. Protect privileged routes and data on the server; do not treat hidden UI elements as access control.

## External data

- Weather: Open-Meteo geocoding and forecast APIs.
- USD and historical USD rates: Central Bank of Uzbekistan JSON API. Gold: the Central Bank's public gold-bar price page (HTML structure can change).
- Bitcoin: CoinGecko public API.

Automated tests cover calendar date calculations, weather-code labels and exchange-rate parsing. External API availability and live browser rendering still require manual smoke testing.

External services may impose rate limits or change response formats. The dashboard requires an internet connection.
