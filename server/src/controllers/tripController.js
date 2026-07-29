import { Trip } from "../models/Trip.js";
import { asyncHandler, ApiError } from "../utils/ApiError.js";

export const listTrips = asyncHandler(async (req, res) => {
  const trips = await Trip.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ trips: trips.map((t) => t.toJSONSafe()) });
});

export const createTrip = asyncHandler(async (req, res) => {
  const { destination, country, notes, imageUrl } = req.body;
  const trip = await Trip.create({ user: req.user._id, destination, country, notes, imageUrl });
  res.status(201).json({ trip: trip.toJSONSafe() });
});

export const deleteTrip = asyncHandler(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
  if (!trip) throw ApiError.notFound("Trip not found");
  await trip.deleteOne();
  res.status(204).end();
});
