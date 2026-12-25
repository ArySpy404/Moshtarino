import session from "express-session";
import MongoStore from "connect-mongo";
import { env } from "./env.js";

export const SESSION_COOKIE_NAME = "moshtarino.sid";
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_MS,
  };
}

export function getClearCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
  };
}

export const sessionStore = MongoStore.create({
  mongoUrl: env.MONGO_URI,
  collectionName: "sessions",
  ttl: SESSION_MAX_AGE_MS / 1000,
});

export const sessionMiddleware = session({
  name: SESSION_COOKIE_NAME,
  secret: env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: sessionStore,
  cookie: getSessionCookieOptions(),
});
