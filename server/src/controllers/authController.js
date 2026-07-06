import { User } from "../models/User.js";
import { asyncHandler, ApiError } from "../utils/ApiError.js";
import { signToken, setAuthCookie, clearAuthCookie } from "../utils/token.js";

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw ApiError.conflict("That email is already registered");

  const user = new User({ name, email });
  await user.setPassword(password);
  await user.save();

  const token = signToken({ sub: user._id.toString() });
  setAuthCookie(res, token);
  res.status(201).json({ user: user.toSafeJSON() });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  if (!user || !(await user.verifyPassword(password))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const token = signToken({ sub: user._id.toString() });
  setAuthCookie(res, token);
  res.json({ user: user.toSafeJSON() });
});

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  res.status(204).end();
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});
