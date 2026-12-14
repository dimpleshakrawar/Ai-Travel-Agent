# TravelMate AI backend

TypeScript Express API with Prisma configured for PostgreSQL. `GET /health`
is a liveness endpoint and does not check the database.
Use Node.js 22.18 or newer.

1. Copy `.env.example` to `.env`. Replace the placeholder password in both
   `POSTGRES_PASSWORD` and `DATABASE_URL` with the same URL-safe local password.
2. From the repository root, start PostgreSQL:
   `docker compose --env-file backend/.env up -d`.
3. In `backend`, run `npm install`, `npm run db:generate`, and `npm run dev`.

The API listens on port 3000 by default; set `PORT` in `.env` to change it.
Run `npm run build` followed by `npm start` for the compiled server, or
`npm test` for the health endpoint test. `npm run db:validate` validates the
Prisma schema. The schema contains no models or migrations yet; add them as
the application features are implemented. The database client is created
on demand and does not connect at startup.
