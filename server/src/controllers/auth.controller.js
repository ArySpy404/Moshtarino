import { registerUser, loginUser } from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  destroySession,
  regenerateSession,
  saveSession,
} from "../utils/session.js";
import {
  SESSION_COOKIE_NAME,
  getClearCookieOptions,
} from "../config/session.js";

async function establishSession(req, userId) {
  await regenerateSession(req);
  req.session.userId = String(userId);
  await saveSession(req);
}

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);

  await establishSession(req, user.id);

  return res.status(201).json({
    status: "success",
    user,
  });
});

export const login = asyncHandler(async (req, res) => {
  const user = await loginUser(req.body);

  await establishSession(req, user.id);

  return res.status(200).json({
    status: "success",
    user,
  });
});

export const logout = asyncHandler(async (req, res) => {
  await destroySession(req);
  res.clearCookie(SESSION_COOKIE_NAME, getClearCookieOptions());

  return res.status(200).json({
    status: "success",
    message: "Logged out successfully",
  });
});

export const me = asyncHandler(async (req, res) => {
  return res.status(200).json({
    status: "success",
    user: req.user,
  });
});
