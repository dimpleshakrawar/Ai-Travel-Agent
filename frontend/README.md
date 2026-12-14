# TravelMate AI frontend

React, TypeScript, Vite, and Tailwind CSS foundation.

Use Node.js 22.18 or newer. Start the backend on port 3000 and apply its
database migrations first (see [backend setup](../backend/README.md)).

```sh
npm install
npm run dev
```

The page supports registration with first name, last name, email and password,
email/password login, Google sign-up/sign-in, session restoration and logout.
Forms validate required names (1-80 characters), email (up to 254 characters),
and registration passwords (12-128 characters); the API independently validates
all input. Existing accounts can log in without reapplying new-password rules.
Session tokens stay in HTTP-only cookies, never browser storage.

For Google sign-in, copy `.env.example` to `.env` and set
`VITE_GOOGLE_CLIENT_ID` to your Google **Web application** OAuth client ID.
Use the same `GOOGLE_CLIENT_ID` on the backend, authorize
`http://localhost:5173` in Google Cloud, then restart Vite. Without this setting,
the page explicitly reports that Google sign-in is unavailable; email/password
registration and login still work. Do not put an OAuth client secret in Vite
environment variables.

Development requests to `/api` are proxied to `http://localhost:3000`.
In production, route `/api` to the backend under the same HTTPS origin as the
frontend, and configure the backend's `APP_ORIGIN` accordingly.

Run `npm run build` to type-check and create a production build, and
`npm run lint` to lint the source. `npm test` tests form validation and API
response handling. Chat, search, and booking remain planned features.
