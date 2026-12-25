import User from "../models/user.model.js";
import Customer from "../models/customer.model.js";
import Interaction from "../models/interaction.model.js";
import Notification from "../models/notification.model.js";
import AppError from "../utils/AppError.js";
import { serializeSettings } from "../utils/serializers.js";

const DEFAULT_SETTINGS = {
  ownerName: "",
  businessName: "",
  email: "",
  phone: "",
  notifyOnCustomer: true,
  notifyOnInteraction: true,
};

export async function getSettings(userId) {
  const user = await User.findById(userId).select("settings").lean();

  if (!user) {
    throw new AppError("User not found", 401);
  }

  return serializeSettings(user);
}

export async function updateSettings(userId, data) {
  const updates = Object.fromEntries(
    Object.entries(data)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => [`settings.${key}`, value]),
  );

  if (Object.keys(updates).length === 0) {
    throw new AppError("At least one field is required", 400);
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { returnDocument: "after", runValidators: true },
  )
    .select("settings")
    .lean();

  if (!user) {
    throw new AppError("User not found", 401);
  }

  return serializeSettings(user);
}

export async function clearAllData(userId) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { settings: DEFAULT_SETTINGS } },
    { returnDocument: "after", runValidators: true },
  )
    .select("settings")
    .lean();

  if (!user) {
    throw new AppError("User not found", 401);
  }

  const [customers, interactions, notifications] = await Promise.all([
    Customer.deleteMany({ userId }),
    Interaction.deleteMany({ userId }),
    Notification.deleteMany({ userId }),
  ]);

  return {
    settings: serializeSettings(user),
    deletedCounts: {
      customers: customers.deletedCount,
      interactions: interactions.deletedCount,
      notifications: notifications.deletedCount,
    },
  };
}
