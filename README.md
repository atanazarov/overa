# Overa Dashboard

Responsive Uzbek-language dashboard built with semantic HTML, CSS and native JavaScript ES modules. Runtime has no third-party JavaScript dependencies.

## Development

```bash
npm install
npm run lint
npm test
```

Serve the repository root with a local HTTP server; ES modules do not run from a `file://` URL.

## Performance

- Uses the system font stack; no external font download is required.
- The decorative background is requested at a reduced resolution and quality.
- Weather coordinates are cached for 30 days and current conditions for 10 minutes.
- Weather requests have an 8-second timeout and retain recent cached data when the API is unavailable.
- Calendar updates reuse cached date formatting and batch DOM insertion.

## Admin panel

Admin access currently uses a fixed four-digit PIN checked in frontend JavaScript. This is a temporary convenience gate, not secure authentication: visitors can inspect the public source and recover the PIN. Before storing or changing private data, move authentication and authorization to a server-side service. The PIN is intentionally unchanged in this cleanup.

## External services

- Weather and geocoding: Open-Meteo APIs.
- Decorative background image: Unsplash image CDN.

Automated checks cover calendar calculations, weather labels and PIN comparison. External API availability and visual browser behavior still require a live smoke test.
