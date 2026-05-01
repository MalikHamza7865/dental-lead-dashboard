# DentLeads Lahore

DentLeads Lahore is a full-stack lead generation and outreach CRM for pitching websites, SEO, and digital services to dentists in Lahore.

## Stack

- Client: React + Vite + Tailwind CSS
- Server: Node.js + Express.js
- Database: PostgreSQL + Sequelize ORM
- Auth: JWT

## Project Structure

```text
client/   React frontend
server/   Express API + Sequelize models and migrations
```

## Prerequisites

- Node.js 20+
- PostgreSQL running on `localhost:5432`

Create the database before running migrations:

```powershell
psql -U postgres -c "CREATE DATABASE dentalleads;"
```

## Server Setup

```powershell
cd server
npm install
Copy-Item .env.example .env
npx sequelize-cli db:migrate
npm run dev
```

Server environment variables:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dentalleads
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_SECRET=replace_this_with_a_secure_secret
PORT=5000
```

## Client Setup

```powershell
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## Useful Scripts

### Server

- `npm run dev` starts the API with file watching
- `npm run start` starts the API normally
- `npm run migrate` runs Sequelize migrations
- `npm run test` runs utility tests

### Client

- `npm run dev` starts the Vite dev server
- `npm run build` creates a production build
- `npm run preview` previews the production build

