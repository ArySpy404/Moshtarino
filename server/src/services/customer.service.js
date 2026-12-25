import Customer from "../models/customer.model.js";
import Interaction from "../models/interaction.model.js";
import Notification from "../models/notification.model.js";
import AppError from "../utils/AppError.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { normalizeDigits, normalizePhone } from "../utils/phone.js";
import { serializeCustomer } from "../utils/serializers.js";
import { createNotification } from "./notification.service.js";

function buildSearchVariants(search) {
  const normalized = normalizePhone(search);
  const digitOnly = normalizeDigits(search);

  return [...new Set([search, normalized, digitOnly])].filter(Boolean);
}

function buildCustomerSearchFilter(search) {
  const variants = buildSearchVariants(search);

  return {
    $or: variants.flatMap((variant) => {
      const pattern = escapeRegex(variant);
      return [
        { name: { $regex: pattern, $options: "i" } },
        { phone: { $regex: pattern, $options: "i" } },
        { email: { $regex: pattern, $options: "i" } },
      ];
    }),
  };
}

export async function createCustomer(userId, data, settings) {
  const email = data.email ?? "";
  const existing = await Customer.exists({
    userId,
    phone: data.phone,
  });

  if (existing) {
    throw new AppError("A customer with this phone number already exists", 409);
  }

  try {
    const customer = await Customer.create({
      userId,
      name: data.name,
      phone: data.phone,
      email,
      status: data.status,
    });

    if (settings?.notifyOnCustomer ?? true) {
      await createNotification(userId, {
        type: "customer",
        title: "مشتری جدید ثبت شد",
        description: `«${customer.name}» به فهرست مشتریان اضافه شد.`,
        customerId: customer._id,
        href: "/dashboard/customers",
      });
    }

    return serializeCustomer(customer);
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError(
        "A customer with this phone number already exists",
        409,
      );
    }

    throw err;
  }
}

export async function listCustomers(userId, query) {
  const { page, limit, search, status, group, sortBy, sortDir } = query;
  const filter = { userId };

  if (status !== "all") {
    filter.status = status;
  }

  if (group === "new") {
    const threshold = new Date();
    threshold.setDate(threshold.getDate() - 30);
    threshold.setHours(0, 0, 0, 0);
    filter.createdAt = { $gte: threshold };
  }

  if (search) {
    Object.assign(filter, buildCustomerSearchFilter(search));
  }

  const direction = sortDir === "asc" ? 1 : -1;
  const sort = { [sortBy]: direction, _id: direction };
  const skip = (page - 1) * limit;

  const [customers, total] = await Promise.all([
    Customer.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Customer.countDocuments(filter),
  ]);

  return {
    customers: customers.map(serializeCustomer),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: skip + customers.length < total,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getCustomer(userId, customerId) {
  const customer = await Customer.findOne({
    _id: customerId,
    userId,
  }).lean();

  if (!customer) {
    throw new AppError("Customer not found", 404);
  }

  return serializeCustomer(customer);
}

export async function updateCustomer(userId, customerId, data) {
  if (data.phone) {
    const duplicate = await Customer.exists({
      userId,
      phone: data.phone,
      _id: { $ne: customerId },
    });

    if (duplicate) {
      throw new AppError(
        "A customer with this phone number already exists",
        409,
      );
    }
  }

  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: customerId, userId },
      { $set: data },
      { returnDocument: "after", runValidators: true },
    ).lean();

    if (!customer) {
      throw new AppError("Customer not found", 404);
    }

    return serializeCustomer(customer);
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError(
        "A customer with this phone number already exists",
        409,
      );
    }

    throw err;
  }
}

export async function deleteCustomer(userId, customerId) {
  const customer = await Customer.findOneAndDelete({
    _id: customerId,
    userId,
  }).lean();

  if (!customer) {
    throw new AppError("Customer not found", 404);
  }

  await Promise.all([
    Interaction.deleteMany({ userId, customerId }),
    Notification.deleteMany({ userId, customerId }),
  ]);

  return serializeCustomer(customer);
}
