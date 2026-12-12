# Evently

Evently is a full-stack event discovery, ticket booking, and event management platform built with React, Vite, Tailwind CSS, Express, and MongoDB.

## Tech Stack

- **Frontend:** React 19, Vite, React Router, Tailwind CSS v4, Axios (`client/`)
- **Backend:** Node.js (v24), Express 5, Mongoose 9, JWT (`HS256`), bcrypt, Helmet, express-rate-limit (`server/`)
- **Database:** MongoDB / MongoDB Atlas (replica set required for multi-document transactions)
- **Testing:** Jest & Supertest (`server/tests/`), Oxlint (`client/`)

## Project Structure

```text
Evently/
├── client/          # React + Vite frontend (deployed on Vercel)
│   ├── vercel.json  # SPA rewrite rule for React Router
│   └── src/
└── server/          # Express + Mongoose API (deployed on Render)
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── scripts/     # Admin seed script (seedAdmin.js)
    ├── services/
    └── tests/
```

## Local Development Setup

### Prerequisites

- Node.js `24.x` (minimum `>=20.19.0` required by Mongoose 9)
- MongoDB Atlas cluster or local MongoDB replica set (transactions require a replica set)

### 1. Backend Setup (`server/`)

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` with your local values:

```env
PORT=5000
MONGO_URI=mongodb+srv://<db_user>:<db_password>@<cluster-host>/evently?retryWrites=true&w=majority
TEST_MONGO_URI=mongodb+srv://<db_user>:<db_password>@<cluster-host>/evently_test?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
JWT_SECRET=<your_64_char_random_secret>
JWT_EXPIRES_IN=24h
ADMIN_NAME=Evently Admin
ADMIN_EMAIL=admin@evently.local
ADMIN_PASSWORD=<strong_admin_password>
```

Seed the initial admin account (optional):

```bash
npm run seed:admin
```

Start the backend development server:

```bash
npm run dev
```

### 2. Frontend Setup (`client/`)

```bash
cd client
npm install
cp .env.example .env
```

Edit `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

## Running Tests, Lint & Build

### Backend Tests (Jest + Supertest)

> **Important:** `TEST_MONGO_URI` must point to a dedicated test database (e.g., `evently_test`), never your production database.

```bash
cd server
npm test
```

### Frontend Build & Lint

```bash
cd client
npm run lint
npm run build
```

## Production Deployment

### 1. MongoDB Atlas

1. Create a production database (e.g., `evently`) on a MongoDB Atlas replica-set cluster.
2. Create a least-privilege database user with `readWrite` permissions scoped to the `evently` database.
3. Configure Network Access (`0.0.0.0/0` for Render dynamic outbound IPs, or Render's static outbound IPs if available).

### 2. Render (Backend)

- **Root Directory:** `server`
- **Runtime:** Node (`24.x`)
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health-Check Path:** `/`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `MONGO_URI=<production_atlas_uri>`
  - `JWT_SECRET=<fresh_64_char_random_secret>`
  - `JWT_EXPIRES_IN=24h`
  - `CLIENT_URL=https://<your-vercel-domain>`

Run `npm run seed:admin` once against the production database (using strong production `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`), then remove `ADMIN_PASSWORD` from Render environment variables if added temporarily.

### 3. Vercel (Frontend)

- **Framework Preset:** `Vite`
- **Root Directory:** `client`
- **Install Command:** `npm install`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Routing:** Handled by `client/vercel.json`
- **Environment Variables:**
  - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
