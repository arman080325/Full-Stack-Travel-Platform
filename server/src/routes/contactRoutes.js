import { Router } from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import { validate } from "../middleware/validate.js";
import { submitContact } from "../controllers/contactController.js";

const router = Router();
const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false });

router.post(
  "/",
  contactLimiter,
  [
    body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 100 }),
    body("email").trim().isEmail().withMessage("A valid email is required").normalizeEmail(),
    body("message").trim().notEmpty().withMessage("Message is required").isLength({ max: 2000 }),
  ],
  validate,
  submitContact
);

export default router;
