import { ContactMessage } from "../models/ContactMessage.js";
import { asyncHandler } from "../utils/ApiError.js";

export const submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  await ContactMessage.create({ name, email, subject, message });
  res.status(201).json({ ok: true, message: "Thanks — we'll get back to you soon." });
});
