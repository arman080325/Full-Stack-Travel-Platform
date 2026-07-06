import { env } from "../config/env.js";

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message || "Internal server error";

  // Mongoose duplicate key (e.g. email already registered)
  if (err.code === 11000) {
    status = 409;
    message = "That email is already registered";
  }
  // Mongoose validation
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  }

  if (status >= 500) console.error("✖", err);

  const body = { error: message };
  if (!env.isProd && status >= 500) body.stack = err.stack;
  res.status(status).json(body);
}
