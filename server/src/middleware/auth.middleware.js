import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { serializeUser } from "../utils/serializers.js";
import { destroySession } from "../utils/session.js";
import {
  SESSION_COOKIE_NAME,
  getClearCookieOptions,
} from "../config/session.js";

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

export const requireAuth = asyncHandler(async (req, res, next) => {
  const userId = req.session?.userId;

  if (!userId || !OBJECT_ID_PATTERN.test(String(userId))) {
    if (req.session?.userId) {
      await destroySession(req);
      res.clearCookie(SESSION_COOKIE_NAME, getClearCookieOptions());
    }
    throw new AppError("Authentication required", 401);
  }

  const user = await User.findById(userId).lean();

  if (!user) {
    await destroySession(req);
    res.clearCookie(SESSION_COOKIE_NAME, getClearCookieOptions());
    throw new AppError("Authentication required", 401);
  }

  req.user = serializeUser(user);
  next();
});

export default requireAuth;
