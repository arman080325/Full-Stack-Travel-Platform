import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

import { env } from "./config/env.js";
import authRoutes from "./routes/authRoutes.js";
import tripRoutes from "./routes/tripRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import travelRoutes from "./routes/travelRoutes.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// server/src -> project root -> public
const PUBLIC_DIR = path.resolve(__dirname, "../../public");

export function createApp() {
  const app = express();
  app.set("trust proxy", 1); // correct client IPs behind Render's proxy (rate limiting)

  // Security headers. CSP is relaxed enough for the existing frontend's CDNs
  // (Font Awesome, Google Fonts, Mapbox) while still restricting the defaults.
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://api.mapbox.com", "https://cdn.jsdelivr.net"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com", "https://api.mapbox.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
          imgSrc: ["'self'", "data:", "blob:", "https:"],
          connectSrc: ["'self'", "https://api.mapbox.com", "https://events.mapbox.com"],
          workerSrc: ["'self'", "blob:"],
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(
    cors({
      origin: env.clientOrigin === "*" ? true : env.clientOrigin.split(","),
      credentials: true,
    })
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  if (!env.isProd) app.use(morgan("dev"));

  // Global soft rate limit for the API surface.
  app.use("/api", rateLimit({ windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false }));

  // Health check (for Render).
  app.get("/api/health", (req, res) => res.json({ status: "ok", uptime: process.uptime() }));

  // API routes
  app.use("/api/auth", authRoutes);
  app.use("/api/trips", tripRoutes);
  app.use("/api/contact", contactRoutes);
  app.use("/api", travelRoutes);

  // Serve the static frontend
  app.use(express.static(PUBLIC_DIR, { extensions: ["html"] }));

  // Unknown /api routes -> JSON 404; everything else falls back to the SPA-ish frontend.
  app.use("/api", notFound);
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(PUBLIC_DIR, "index.html"));
  });

  app.use(errorHandler);
  return app;
}
