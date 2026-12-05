# Sherzod Dashboard

Responsive Uzbek-language dashboard with a live clock, monthly calendar, Urganch weather (Open-Meteo), and admin login UI.

## Run locally

Open `index.html` in a modern browser, or serve this folder with any static web server.

## Important: admin authentication

The admin form is currently a visual/front-end placeholder. It intentionally does not validate a password in browser code. Before using it as a real admin login, connect a secure authentication backend (for example Supabase Auth or Firebase Authentication) and protect admin routes/data server-side.

## Weather

Weather is loaded from the public Open-Meteo geocoding and forecast APIs. Internet access is required.
