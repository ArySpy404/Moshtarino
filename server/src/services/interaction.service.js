import Customer from "../models/customer.model.js";
import Interaction from "../models/interaction.model.js";
import AppError from "../utils/AppError.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { normalizeDigits, normalizePhone } from "../utils/phone.js";
import { serializeInteraction } from "../utils/serializers.js";
import { createNotification } from "./notification.service.js";

function buildSearchVariants(search) {
  const normalized = normalizePhone(search);
  const digitOnly = normalizeDigits(search);

  return [...new Set([search, normalized, digitOnly])].filter(Boolean);
}

async function findOwnedCustomerName(userId, customerId, message) {
  const customer = await Customer.findOne({
    _id: customerId,
    userId,
  })
    .select("name")
    .lean();

  if (!customer) {
    throw new AppError(message, 404);
  }

  return customer;
}

async function buildInteractionFilter(userId, query) {
  const filter = { userId };

  if (query.type !== "all") {
    filter.type = query.type;
  }

  if (query.customerId !== "all") {
    filter.customerId = query.customerId;
  }

  if (query.search) {
    const variants = buildSearchVariants(query.search);
    const namePatterns = variants.map((variant) => ({
      name: { $regex: escapeRegex(variant), $options: "i" },
    }));

    const matchingCustomerIds = await Customer.find({
      userId,
      $or: namePatterns,
    }).distinct("_id");

    const or = variants.map((variant) => ({
      note: { $regex: escapeRegex(variant), $options: "i" },
    }));

    if (matchingCustomerIds.length > 0) {
      or.push({ customerId: { $in: matchingCustomerIds } });
    }

    filter.$or = or;
  }

  return filter;
}

export async function createInteraction(userId, data, settings) {
  const customer = await findOwnedCustomerName(
    userId,
    data.customerId,
    "Customer not found",
  );

  const interaction = await Interaction.create({
    userId,
    customerId: data.customerId,
    type: data.type,
    note: data.note,
    date: data.date,
  });

  if (settings?.notifyOnInteraction ?? true) {
    await createNotification(userId, {
      type: "interaction",
      title: "تعامل جدید ثبت شد",
      description: `تعامل با «${customer.name}» ثبت شد.`,
      customerId: customer._id,
      href: "/dashboard/interactions",
    });
  }

  return serializeInteraction(interaction);
}

export async function listInteractions(userId, query) {
  const { page, limit, sortDir } = query;
  const filter = await buildInteractionFilter(userId, query);
  const direction = sortDir === "asc" ? 1 : -1;
  const skip = (page - 1) * limit;

  const [interactions, total] = await Promise.all([
    Interaction.find(filter)
      .sort({ date: direction, _id: direction })
      .skip(skip)
      .limit(limit)
      .lean(),
    Interaction.countDocuments(filter),
  ]);

  return {
    interactions: interactions.map(serializeInteraction),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: skip + interactions.length < total,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getInteraction(userId, interactionId) {
  const interaction = await Interaction.findOne({
    _id: interactionId,
    userId,
  }).lean();

  if (!interaction) {
    throw new AppError("Interaction not found", 404);
  }

  return serializeInteraction(interaction);
}

export async function updateInteraction(userId, interactionId, data) {
  const existing = await Interaction.findOne({
    _id: interactionId,
    userId,
  })
    .select("customerId")
    .lean();

  if (!existing) {
    throw new AppError("Interaction not found", 404);
  }

  if (
    data.customerId &&
    String(data.customerId) !== String(existing.customerId)
  ) {
    await findOwnedCustomerName(userId, data.customerId, "Customer not found");
  }

  const interaction = await Interaction.findOneAndUpdate(
    { _id: interactionId, userId },
    { $set: data },
    { returnDocument: "after", runValidators: true },
  ).lean();

  if (!interaction) {
    throw new AppError("Interaction not found", 404);
  }

  return serializeInteraction(interaction);
}

export async function deleteInteraction(userId, interactionId) {
  const interaction = await Interaction.findOneAndDelete({
    _id: interactionId,
    userId,
  }).lean();

  if (!interaction) {
    throw new AppError("Interaction not found", 404);
  }

  return serializeInteraction(interaction);
}
