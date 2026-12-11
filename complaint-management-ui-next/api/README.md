# Local backend

All SQL Server access and reusable database operations live under this folder. Next.js route files in `src/app/api` are thin HTTP adapters; the application UI keeps its existing routes.

## Configure SQL Server

Copy `.env.example` values into the project root `.env.local`, then set `DB_SERVER`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`. `DB_PORT` is optional. The database must already exist. On the first API request, `db/initialize.ts` runs `db/schema.sql` to create the application tables if they are missing.

The connection uses SQL Server username/password authentication. `DB_ENCRYPT` and `DB_TRUST_SERVER_CERTIFICATE` control the driver TLS options.

## Functions

- `db/connection.ts` creates and reuses the SQL Server connection pool.
- `db/initialize.ts` creates the schema once per server process.
- `services/requests.ts` lists, creates, and updates request records.
- `services/generateID.ts` allocates sequential, financial-year request IDs in SQL Server (`1` for complaint, `2` for enquiry).
- `services/helpDesk.ts` lists and creates Help Desk tickets.
- `services/masterOptions.ts` reads and saves dropdown option sets.
- `http.ts` handles JSON payload parsing and API errors.

Request form data and Help Desk ticket details are stored as JSON payloads beside their identifiers and timestamps. Master option sets are keyed by master name and optional parent option. This keeps the initial schema small while storing the current frontend data; it can be normalized further when the database name and integration scope are confirmed.

## API routes

- `GET /api/requests`, `POST /api/requests`, `PUT /api/requests/:id`
- `POST /api/requests/next-id` with `{ "type": "complaint" | "enquiry" }`
- `GET /api/help-desk`, `POST /api/help-desk`
- `GET /api/masters/options`, `PUT /api/masters/options`

There is no authentication layer in this initial local setup.
