import axios from "axios";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const BASE = "https://test.api.amadeus.com";
let cachedToken = null;
let tokenExpiry = 0;

async function getToken() {
  if (!env.amadeusKey || !env.amadeusSecret) {
    throw new ApiError(503, "Flight/hotel search is not configured (missing Amadeus credentials)");
  }
  const now = Date.now();
  if (cachedToken && now < tokenExpiry - 60_000) return cachedToken;
  const res = await axios.post(
    `${BASE}/v1/security/oauth2/token`,
    new URLSearchParams({
      grant_type: "client_credentials",
      client_id: env.amadeusKey,
      client_secret: env.amadeusSecret,
    }),
    { headers: { "Content-Type": "application/x-www-form-urlencoded" }, timeout: 8000 }
  );
  cachedToken = res.data.access_token;
  tokenExpiry = now + (res.data.expires_in || 1799) * 1000;
  return cachedToken;
}

export async function searchFlights({ origin, destination, departureDate, returnDate, adults }) {
  const token = await getToken();
  const params = { originLocationCode: origin, destinationLocationCode: destination, departureDate, adults, max: 20 };
  if (returnDate) params.returnDate = returnDate;
  const res = await axios.get(`${BASE}/v2/shopping/flight-offers`, {
    headers: { Authorization: `Bearer ${token}` }, params, timeout: 12000,
  });
  return res.data || { data: [] };
}

export async function autocompleteAirports(keyword) {
  if (!keyword || keyword.length < 2) return { data: [] };
  const token = await getToken();
  const res = await axios.get(`${BASE}/v1/reference-data/locations`, {
    headers: { Authorization: `Bearer ${token}` },
    params: { subType: "AIRPORT,CITY", keyword, "page[limit]": 8 }, timeout: 7000,
  });
  return res.data || { data: [] };
}

export async function searchHotels({ cityCode, checkInDate, checkOutDate, adults, currency }) {
  const token = await getToken();
  const res = await axios.get(`${BASE}/v3/shopping/hotel-offers`, {
    headers: { Authorization: `Bearer ${token}` },
    params: { cityCode, checkInDate, checkOutDate, adults: adults || 1, roomQuantity: 1, currency: currency || "USD" },
    timeout: 14000,
  });
  return res.data || { data: [] };
}
