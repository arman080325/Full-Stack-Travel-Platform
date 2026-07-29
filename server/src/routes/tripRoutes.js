import { Router } from "express";
import { body } from "express-validator";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { listTrips, createTrip, deleteTrip } from "../controllers/tripController.js";

const router = Router();
router.use(requireAuth);

router.get("/", listTrips);
router.post(
  "/",
  [
    body("destination").trim().notEmpty().withMessage("Destination is required").isLength({ max: 120 }),
    body("country").optional().trim().isLength({ max: 120 }),
    body("notes").optional().trim().isLength({ max: 1000 }),
  ],
  validate,
  createTrip
);
router.delete("/:id", deleteTrip);

export default router;
