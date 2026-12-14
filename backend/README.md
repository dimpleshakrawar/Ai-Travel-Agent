# TravelMate AI backend

TypeScript Express API with Prisma configured for PostgreSQL. `GET /health`
is a liveness endpoint and does not check the database.
Use Node.js 22.18 or newer.

1. Copy `.env.example` to `.env`. Replace the placeholder password in both
   `POSTGRES_PASSWORD` and `DATABASE_URL` with the same URL-safe local password.
2. From the repository root, start PostgreSQL:
   `docker compose --env-file backend/.env up -d`.
3. In `backend`, run `npm install`, `npm run db:generate`,
   `npm run db:migrate`, and `npm run dev`.

The API listens on port 3000 by default; set `PORT` in `.env` to change it.
Run `npm run build` followed by `npm start` for the compiled server, or
`npm test` for the API tests. `npm run db:validate` validates the Prisma
schema. The database client is created on demand and does not connect at startup.
After schema changes, run `npm run db:generate` to regenerate the client.

## Authentication

All endpoints are under `/api/auth` and accept JSON:

| Method | Path | Body / result |
| --- | --- | --- |
| POST | `/register` | `{ firstName, lastName, email, password }`; creates an account and signs in (201) |
| POST | `/login` | `{ email, password }`; signs in (200) |
| POST | `/google` | `{ credential }` containing a Google ID token; registers or signs in (200) |
| GET | `/me` | Returns the current user, or 401 |
| POST | `/logout` | Revokes the current session and clears its cookie (204) |

Successful authentication and `/me` return
`{ user: { id, firstName, lastName, email } }`. Errors return `{ message, fields? }`;
validation errors use 400, invalid credentials use 401, and duplicate accounts
use 409. Names are trimmed and must be 1-80 characters; emails are trimmed,
lowercased, validated, and limited to 254 characters. New passwords must be
12-128 characters; passwords are never trimmed.

Passwords use salted scrypt hashes. Random seven-day session tokens are stored
only as SHA-256 hashes in PostgreSQL and sent in HTTP-only, SameSite=Lax cookies.
Set `NODE_ENV=production` to require secure cookies, serve over HTTPS, and set
`APP_ORIGIN` to the exact frontend origin (without a trailing slash). Serve the
frontend and `/api` on the same origin; the Vite development proxy already does
this locally. Browser POST requests from other origins are rejected.

Credential endpoints share a limit of 20 attempts per IP per 15 minutes.
The limiter uses process-local memory; multi-instance deployments need a shared
rate-limit store. Configure Express's trusted proxies for your actual reverse
proxy topology before deploying behind one. Periodically remove expired
`Session` rows; expired sessions are always rejected even before cleanup.

### Google setup

Create a **Web application** OAuth client in Google Cloud, configure its consent
screen/test users, and add `http://localhost:5173` to **Authorized JavaScript
origins** (also add your production frontend origin). Set `GOOGLE_CLIENT_ID`
here and the same value as `VITE_GOOGLE_CLIENT_ID` in the frontend. No Google
client secret is needed for this ID-token flow.

The API verifies Google's signature, audience, issuer, expiration, and verified
email claim; client-supplied profile fields are not trusted. Existing password
accounts are deliberately not auto-linked by email: use password login for
those accounts. Missing Google configuration returns 503; email/password
authentication remains available.

### Database integration test

Run migrations on a dedicated test database, then run:

```sh
AUTH_TEST_DATABASE_URL=postgresql://... npm test
```

Without this variable, only the PostgreSQL integration test is skipped.
It creates uniquely named users and deletes only its own records.
