import mongoose from "mongoose";
import Customer from "../models/customer.model.js";
import Interaction from "../models/interaction.model.js";
import {
  serializeCustomer,
  serializeInteraction,
} from "../utils/serializers.js";
import { interactionTypes } from "../validators/interaction.validator.js";

const NEW_CUSTOMER_DAYS = 30;
const INTERACTION_TYPES = interactionTypes;

function monthKey(year, month) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

function buildLastSixMonthBuckets(now = new Date()) {
  const buckets = [];

  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1),
    );
    buckets.push({
      key: monthKey(date.getUTCFullYear(), date.getUTCMonth() + 1),
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      start: date,
      end: new Date(
        Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1),
      ),
    });
  }

  return buckets;
}

export async function getDashboard(userId) {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const now = new Date();
  const newThreshold = new Date(
    now.getTime() - NEW_CUSTOMER_DAYS * 24 * 60 * 60 * 1000,
  );
  const monthBuckets = buildLastSixMonthBuckets(now);

  const [
    totalCustomers,
    activeCustomers,
    newCustomersLast30Days,
    totalInteractions,
    recentCustomers,
    recentInteractions,
    growthRows,
    typeRows,
  ] = await Promise.all([
    Customer.countDocuments({ userId }),
    Customer.countDocuments({ userId, status: "active" }),
    Customer.countDocuments({ userId, createdAt: { $gte: newThreshold } }),
    Interaction.countDocuments({ userId }),
    Customer.find({ userId }).sort({ createdAt: -1, _id: -1 }).limit(5).lean(),
    Interaction.find({ userId }).sort({ date: -1, _id: -1 }).limit(4).lean(),
    Customer.aggregate([
      {
        $match: {
          userId: userObjectId,
          createdAt: { $gte: monthBuckets[0].start },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
    ]),
    Interaction.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: "$type", count: { $sum: 1 } } },
    ]),
  ]);

  const growthMap = new Map(
    growthRows.map((row) => [
      monthKey(row._id.year, row._id.month),
      row.count,
    ]),
  );

  const customerGrowth = monthBuckets.map((bucket) => ({
    key: bucket.key,
    year: bucket.year,
    month: bucket.month,
    count: growthMap.get(bucket.key) ?? 0,
  }));

  const typeMap = new Map(typeRows.map((row) => [row._id, row.count]));
  const interactionTypeBreakdown = INTERACTION_TYPES.map((type) => ({
    type,
    count: typeMap.get(type) ?? 0,
  }));

  return {
    stats: {
      totalCustomers,
      activeCustomers,
      inactiveCustomers: totalCustomers - activeCustomers,
      newCustomersLast30Days,
      totalInteractions,
    },
    recentCustomers: recentCustomers.map(serializeCustomer),
    recentInteractions: recentInteractions.map(serializeInteraction),
    customerGrowth,
    interactionTypeBreakdown,
  };
}
