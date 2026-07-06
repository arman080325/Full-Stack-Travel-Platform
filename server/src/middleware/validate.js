import { validationResult } from "express-validator";

/** Runs after a validation chain; returns 400 with field errors if any failed. */
export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const fieldErrors = {};
  for (const e of result.array()) {
    if (!fieldErrors[e.path]) fieldErrors[e.path] = e.msg;
  }
  return res.status(400).json({ error: "Validation failed", fieldErrors });
}
