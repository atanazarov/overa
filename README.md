# Overa Dashboard

Responsive Uzbek-language dashboard built with semantic HTML, CSS and native JavaScript ES modules.

## Requirements

- Node.js 20 or newer
- npm
- Supabase project

## Development

```bash
npm install
npm run lint
npm test
```

For local preview, serve the repository root with any static HTTP server. ES modules should not be opened through a `file://` URL.

## Supabase admin authentication setup

The admin login uses Supabase Auth email/password. The browser only contains the Supabase project URL and publishable anon key; never put a service-role key in this repository.

1. Create a Supabase project.
2. In **Project Settings → API**, copy the Project URL and anon/public key.
3. Put those values in `js/supabase-config.js` (replace the two placeholders).
4. In **Authentication → Users**, create the admin user with an email and password.
5. In the Supabase SQL Editor, grant that account the admin role (replace the email):

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
  || '{"role":"admin"}'::jsonb
where email = 'admin@example.com';
```

6. Sign out and sign in again so the refreshed user session contains the updated role.
7. In **Authentication → URL Configuration**, add your GitHub Pages site URL to the allowed redirect/site URLs.

The frontend verifies the authenticated user with Supabase and only reveals the admin dashboard when `app_metadata.role` is `admin`. Do not grant the role through user-editable `user_metadata`. Any future admin data/API must also enforce authorization with Supabase Row Level Security policies; hiding UI is not a security boundary.

## Project structure

```text
overa/
├── css/
│   └── main.css
├── js/
│   ├── app.js
│   ├── auth.js
│   ├── admin.js
│   ├── supabase-config.js
│   ├── calendar.js
│   └── weather.js
├── tests/
├── index.html
└── package.json
```

## External data

- Weather: Open-Meteo geocoding and forecast APIs.
- Authentication: Supabase Auth.

Automated tests cover calendar date calculations and weather-code labels. External API availability and live browser rendering still require manual smoke testing.
