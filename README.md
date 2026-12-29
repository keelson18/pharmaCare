# PharmaCare Health Records System

PharmaCare is a web app for pharmacies to manage customers, health test records, reports, and staff accounts.

## Stack

- React, Vite, React Router, and Recharts
- Node.js and Express
- PostgreSQL with `pg`
- JWT authentication and bcrypt password hashing

## Project layout

```text
pharmaCare/
├── client/              React application
├── server/              Express API
├── database/schema.sql  PostgreSQL tables and indexes
├── dev.mjs              Starts the client and API together
├── package.json         Root development command
└── .env.example         Local configuration template
```

## Local setup with Laragon

### 1. Start PostgreSQL

Start PostgreSQL. PharmaCare connects to `127.0.0.1:5432`. make sure you are connecting to PostgreSQL.

Create the database if it does not already exist, then apply the schema from the project root in PowerShell:

```powershell
& 'your db root' -h 127.0.0.1 -U postgres pharmacare
& 'your db root' -h 127.0.0.1 -p 5432 -U postgres -d pharmacare -v ON_ERROR_STOP=1 -f database/schema.sql
```

If `pharmacare` already exists, skip the `createdb` command. The schema can be applied again safely.

create a PostgreSQL session with host `127.0.0.1`, port `5432`, user `postgres`, and database `pharmacare`. Set the password to match your local PostgreSQL configuration.

### 2. Configure the environment

Copy `.env.example` to `.env` in the project root. Set `DB_PASSWORD` to the password for your local PostgreSQL user if it has one, and replace `JWT_SECRET` with a private random value. The `.env` file is ignored by Git.

### 3. Install dependencies and start the app

From the project root:

```bash
npm ci --prefix server
npm ci --prefix client
npm run dev
```

The API runs on `http://localhost:5000`. Vite normally uses `http://localhost:3000`; if that port is busy, use the alternate URL printed by Vite. Press Ctrl+C to stop both processes.

Check the API and database connection at `http://localhost:5000/api/health`. A healthy response includes `"database":"connected"`.

## Accounts

The database starts without users. The first admin account must be created directly in the database with a bcrypt-hashed password because registration is admin-only. After that, admins can add staff and admin accounts through Settings. The app uses the roles `staff`, `admin`, and `superadmin`; superadmin accounts must be provisioned directly in the database.

## API routes

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Sign in | Public |
| POST | `/api/auth/register` | Add staff/admin account | Admin |
| GET | `/api/auth/profile` | Current account | Signed in |
| GET, POST | `/api/customers` | List or add customers | Signed in |
| GET, PUT | `/api/customers/:id` | View or update a customer | Signed in |
| GET, POST | `/api/tests` | List or record tests | Signed in |
| GET | `/api/tests/customer/:id` | Customer test history | Signed in |
| GET | `/api/reports/daily` | Daily report | Signed in |
| GET | `/api/reports/summary` | Dashboard summary | Signed in |
| GET | `/api/reports/weekly` | Weekly report | Signed in |
| GET | `/api/users` | List accounts | Admin |
| DELETE | `/api/users/:id` | Delete an account | Admin |
| GET | `/api/notifications` | Activity notifications | Superadmin |
| GET | `/api/health` | API and database status | Public |
