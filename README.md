# TripBoss — Full-Stack Travel Platform

A travel platform — flight & hotel search, trip planning tools, and saved trips — rebuilt from a static multi-page site into a full-stack **Node · Express · MongoDB** application with real authentication.

> **Stack:** Node.js, Express, MongoDB (Mongoose), JWT auth, vanilla JS frontend
> **Status:** Backend foundation + auth complete (increment 1 of 5)

---

## Why this rebuild

The original TripBoss was a static site that called third-party travel APIs directly from the browser — including **hardcoded Amadeus API keys shipped to every visitor**. This rebuild puts a real backend in front of it: server-side API proxying, user accounts, saved trips, and hardened security.

| Original | This Rebuild |
|---|---|
| Static site, no backend for hotels | Node/Express API with MongoDB |
| Amadeus keys hardcoded in browser JS | Keys server-side only, never shipped to the client |
| Login/signup were UI mockups | Real JWT auth (httpOnly cookie) + bcrypt |
| No persistence beyond `localStorage` | Per-user saved trips, favorites, bookings *(incoming)* |
| No validation, rate limiting, or security headers | express-validator, rate limiting, Helmet CSP |

---

## Architecture

```
Browser (vanilla JS frontend, served by Express)
        │
        ▼
Express API  ──►  MongoDB (Mongoose)
        │
        └──►  Amadeus API (server-side proxy, from increment 2)
```

Layered backend: `routes → middleware (validate/auth/rate-limit) → controllers → models`.

## Project structure

```
tripboss/
├── server/                 # Node/Express backend
│   ├── src/
│   │   ├── config/         # env, db connection
│   │   ├── models/         # Mongoose schemas (User, …)
│   │   ├── middleware/      # auth, validate, error handler, 404
│   │   ├── controllers/     # request handlers
│   │   ├── routes/          # route definitions
│   │   ├── utils/           # JWT + cookie helpers, ApiError
│   │   ├── app.js           # Express app assembly
│   │   └── server.js        # entrypoint
│   ├── tests/               # Jest + Supertest (in-memory Mongo)
│   └── package.json
├── public/                  # the frontend (served statically by Express)
├── Dockerfile
└── render.yaml
```

---

## Getting started

**Prerequisites:** Node 20+ and a MongoDB connection (local, or a free MongoDB Atlas cluster).

```bash
cd server
cp .env.example .env          # then edit MONGO_URI and JWT_SECRET
npm install
npm run dev                   # starts on http://localhost:5000
```

Open **http://localhost:5000/** — the backend serves the full TripBoss frontend, and the API lives under `/api`.

| URL | Purpose |
|---|---|
| `/` | TripBoss frontend |
| `/api/health` | Health check |
| `/api/auth/register` · `/login` · `/logout` · `/me` | Authentication |

## Testing

```bash
cd server
npm test
```

Jest + Supertest run the auth suite against an in-memory MongoDB (`mongodb-memory-server` downloads a Mongo binary automatically on first run). Covers registration, duplicate-email rejection, validation errors, login success/failure, and the authenticated `/me` route.

## Configuration

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string for signing tokens |
| `CLIENT_ORIGIN` | Allowed CORS origin(s), comma-separated |
| `AMADEUS_API_KEY` / `AMADEUS_API_SECRET` | Amadeus credentials (server-side) |

## Roadmap

- [x] Backend foundation, auth (register/login/logout/me), security middleware, tests
- [ ] Flights & hotels unified behind the backend (server-side Amadeus + caching)
- [ ] Saved trips, favorites, bookings, contact messages
- [ ] Frontend wiring (real auth UI, hotels via backend, saved-trip UX)
- [ ] UI/UX modernization pass
- [ ] Deploy (Render + MongoDB Atlas)

## Author

**Arman Ahemad Khan** · [arman-portfolio.online](https://arman-portfolio.online)

## License

MIT
