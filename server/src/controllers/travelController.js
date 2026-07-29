import { asyncHandler } from "../utils/ApiError.js";
import * as amadeus from "../services/amadeus.js";

// POST /api/searchFlights   { origin, destination, departureDate, returnDate, adults }
export const searchFlights = asyncHandler(async (req, res) => {
  const { origin, destination, departureDate, returnDate, adults } = req.body;
  if (!origin || !destination || !departureDate || !adults) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  res.json(await amadeus.searchFlights({ origin, destination, departureDate, returnDate, adults }));
});

// GET /api/autocomplete?keyword=
export const autocomplete = asyncHandler(async (req, res) => {
  res.json(await amadeus.autocompleteAirports(req.query.keyword));
});

// GET /api/searchHotels?cityCode=&checkInDate=&checkOutDate=&adults=&currency=
export const searchHotels = asyncHandler(async (req, res) => {
  const { cityCode, checkInDate, checkOutDate, adults, currency } = req.query;
  if (!cityCode || !checkInDate || !checkOutDate) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  res.json(await amadeus.searchHotels({ cityCode, checkInDate, checkOutDate, adults, currency }));
});
