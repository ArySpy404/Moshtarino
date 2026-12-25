import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import { normalizePhone } from "../utils/phone.js";
import { serializeUser } from "../utils/serializers.js";

const BCRYPT_ROUNDS = 12;

export async function registerUser(data) {
  const fullName = data.fullName.trim();
  const email = data.email.trim().toLowerCase();
  const phone = normalizePhone(data.phone);

  const existingUser = await User.findOne({
    $or: [{ email }, { phone }],
  })
    .select("_id")
    .lean();

  if (existingUser) {
    throw new AppError("Email or phone number is already registered", 409);
  }

  const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

  try {
    const user = await User.create({
      fullName,
      email,
      phone,
      passwordHash,
      settings: {
        ownerName: fullName,
      },
    });

    return serializeUser(user);
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError("Email or phone number is already registered", 409);
    }

    throw err;
  }
}

export async function loginUser(data) {
  const rawIdentifier = data.identifier ?? data.email ?? data.phone;
  const identifier = String(rawIdentifier ?? "").trim();

  if (!identifier) {
    throw new AppError("Email, phone, or identifier is required", 400);
  }

  const query = identifier.includes("@")
    ? { email: identifier.toLowerCase() }
    : { phone: normalizePhone(identifier) };

  const user = await User.findOne(query).select("+passwordHash");

  if (!user) {
    throw new AppError("Invalid credentials", 401);
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.passwordHash,
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid credentials", 401);
  }

  return serializeUser(user);
}
