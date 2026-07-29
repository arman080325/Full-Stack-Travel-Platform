# TripBoss — Full-Stack Travel Platform

A production-grade travel platform: flight & hotel search, destination tools, and per-user saved trips — rebuilt from a static multi-page site into a full-stack **Node · Express · MongoDB** application with real authentication.

> **Stack:** Node.js, Express, MongoDB (Mongoose), JWT auth (httpOnly cookie), vanilla-JS frontend
> **Live:** _add your Render URL here_

---

## Why this rebuild

The original TripBoss was a static site that called the Amadeus travel API **directly from the browser with hardcoded API keys** shipped to every visitor. This version puts a real backend in front of everything.

| Original | This Rebuild |
|---|---|
| Static site; Amadeus keys hardcoded in browser JS | All Amadeus calls server-side; **no keys ever reach the client** |
| Login / signup were UI mockups | Real JWT auth (httpOnly cookie) + bcrypt password hashing |
| No persistence beyond `localStorage` | Per-user **saved trips** in MongoDB |
| No contact handling | Contact form persists to the database |
| No validation / rate limiting / security headers | express-validator, rate limiting, Helmet CSP |
| YouTube-embed hero (autoplay, CSP issues) | Clean static hero image |

## Features

- 🔐 **Authentication** — register / login / logout / session, bcrypt + JWT-in-httpOnly-cookie
- 🧳 **My Trips** — logged-in users save, view, and delete destinations (owner-scoped in MongoDB)
- ✈️ **Flight search** & 🏨 **hotel search** — proxied server-side through Amadeus (keys stay on the server)
- 📬 **Contact form** — validated and stored in the database
- 🛡️ Helmet CSP, CORS with credentials, global + per-route rate limiting, centralized error handling
- 🧪 Integration tests (Jest + Supertest, in-memory MongoDB)

## Architecture

```
Browser (vanilla JS, served by Express)
      │
      ▼
Express API ──► MongoDB (users, trips, messages)
      │
      └──► Amadeus API (server-side proxy — flights & hotels)
```

Layered backend: `routes → middleware (validate / auth / rate-limit) → controllers → models`.

## Project structure

```
├── server/                     # Node/Express backend
│   ├── src/
│   │   ├── config/  models/  middleware/  controllers/  routes/  services/  utils/
│   │   ├── app.js   server.js
│   └── tests/                  # auth + feature integration tests
└── public/                     # frontend (served statically by Express)
    ├── index.html  mytrips.html
    ├── js/auth-ui.js  js/mytrips.js  js/script.js
    ├── flight/  hotel/  tools/  HTML/  css/  images/
```

## Getting started

**Prerequisites:** Node 20+ and a MongoDB connection (local or MongoDB Atlas).

```bash
cd server
cp .env.example .env         # set MONGO_URI, JWT_SECRET, and Amadeus keys
npm install
npm run dev                  # http://localhost:5000
```

Open **http://localhost:5000/** — the backend serves the frontend and the API under `/api`.

## Configuration (`server/.env`)

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string for signing tokens |
| `CLIENT_ORIGIN` | Allowed CORS origin(s) |
| `AMADEUS_API_KEY` / `AMADEUS_API_SECRET` | Amadeus credentials (free test keys at developers.amadeus.com) |

## API

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` · `/login` | — | Create account / sign in |
| POST | `/api/auth/logout` | — | End session |
| GET | `/api/auth/me` | ✓ | Current user |
| GET/POST/DELETE | `/api/trips` · `/api/trips/:id` | ✓ | Saved trips (owner-scoped) |
| POST | `/api/contact` | — | Store a contact message |
| POST | `/api/searchFlights` | — | Flight search (Amadeus proxy) |
| GET | `/api/autocomplete` | — | Airport/city autocomplete |
| GET | `/api/searchHotels` | — | Hotel search (Amadeus proxy) |

## Testing

```bash
cd server && npm test
```

Jest + Supertest against an in-memory MongoDB: auth (register/login/duplicate/validation/`/me`), the full saved-trips CRUD lifecycle, owner-isolation (one user can't delete another's trip), and contact storage.

## Deployment

Single Docker container on **Render**, backed by **MongoDB Atlas**. Set the env vars above, health check `/api/health`, deploy.

## Author

**Arman Ahemad Khan** · [arman-portfolio.online](https://arman-portfolio.online)

## License

MIT
