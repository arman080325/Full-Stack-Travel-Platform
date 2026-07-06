import { User } from "../models/User.js";
import { verifyToken, COOKIE_NAME } from "../utils/token.js";
import { ApiError } from "../utils/ApiError.js";

/** Requires a valid session; attaches req.user. */
export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) throw ApiError.unauthorized();
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.sub);
    if (!user) throw ApiError.unauthorized();
    req.user = user;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return next(ApiError.unauthorized("Session expired — please sign in again"));
    }
    next(err);
  }
}
