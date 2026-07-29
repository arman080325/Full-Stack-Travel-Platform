import { Router } from "express";
import { searchFlights, autocomplete, searchHotels } from "../controllers/travelController.js";

const router = Router();
router.post("/searchFlights", searchFlights);
router.get("/autocomplete", autocomplete);
router.get("/searchHotels", searchHotels);

export default router;
