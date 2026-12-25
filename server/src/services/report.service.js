import mongoose from "mongoose";
import Customer from "../models/customer.model.js";
import Interaction from "../models/interaction.model.js";
import {
  serializeCustomer,
} from "../utils/serializers.js";
import { interactionTypes } from "../validators/interaction.validator.js";

const NEW_CUSTOMER_DAYS = 30;

function pad(value) {
  return String(value).padStart(2, "0");
}

function utcDateKey(date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate(),
  )}`;
}

function utcMonthKey(date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}

function startOfUtcDay(date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function buildDailyBuckets(now, days) {
  const today = startOfUtcDay(now);
  const buckets = [];

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const start = new Date(today);
    start.setUTCDate(start.getUTCDate() - offset);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);
    buckets.push({ key: utcDateKey(start), start, end });
  }

  return buckets;
}

function buildMonthlyBuckets(startMonth, endMonth) {
  const buckets = [];
  const cursor = new Date(
    Date.UTC(startMonth.getUTCFullYear(), startMonth.getUTCMonth(), 1),
  );
  const last = new Date(
    Date.UTC(endMonth.getUTCFullYear(), endMonth.getUTCMonth(), 1),
  );

  while (cursor <= last) {
    const start = new Date(cursor);
    const end = new Date(
      Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1),
    );
    buckets.push({ key: utcMonthKey(start), start, end });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  return buckets;
}

function countInBuckets(dates, buckets, threshold) {
  return buckets.map((bucket) => ({
    key: bucket.key,
    count: dates.filter((date) => {
      if (!date || date < bucket.start || date >= bucket.end) return false;
      return !threshold || date >= threshold;
    }).length,
  }));
}

function buildTimeSeries(dates, days, now) {
  if (days && days <= 7) {
    const buckets = buildDailyBuckets(now, days);
    return countInBuckets(dates, buckets, null);
  }

  const currentMonth = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  );

  if (days === null) {
    const validDates = dates.filter(Boolean);
    if (validDates.length === 0) {
      return buildMonthlyBuckets(
        new Date(
          Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1),
        ),
        currentMonth,
      ).map((bucket) => ({ key: bucket.key, count: 0 }));
    }

    const earliest = new Date(
      Math.min(...validDates.map((date) => date.getTime())),
    );
    const startMonth = new Date(
      Date.UTC(earliest.getUTCFullYear(), earliest.getUTCMonth(), 1),
    );
    const buckets = buildMonthlyBuckets(startMonth, currentMonth);
    return countInBuckets(validDates, buckets, null);
  }

  const threshold = startOfUtcDay(now);
  threshold.setUTCDate(threshold.getUTCDate() - days);

  const buckets = buildMonthlyBuckets(
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1)),
    currentMonth,
  );

  return countInBuckets(dates, buckets, threshold);
}

function toDateArray(items, field) {
  return items
    .map((item) => item[field])
    .filter((value) => value instanceof Date && !Number.isNaN(value.getTime()));
}

export async function getReport(userId, query) {
  const range = query.range;
  const days = range === "all" ? null : Number(range);
  const now = new Date();
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const threshold = days === null ? null : startOfUtcDay(now);
  if (threshold) {
    threshold.setUTCDate(threshold.getUTCDate() - days);
  }

  const newCustomerThreshold = new Date(
    now.getTime() - NEW_CUSTOMER_DAYS * 24 * 60 * 60 * 1000,
  );

  const interactionMatch = { userId: userObjectId };
  if (threshold) interactionMatch.date = { $gte: threshold };

  const [
    totalCustomers,
    activeCustomers,
    newCustomersLast30Days,
    totalInteractions,
    customerDatesRaw,
    interactionDatesRaw,
    typeRows,
    topRows,
  ] = await Promise.all([
    Customer.countDocuments({ userId }),
    Customer.countDocuments({ userId, status: "active" }),
    Customer.countDocuments({ userId, createdAt: { $gte: newCustomerThreshold } }),
    Interaction.countDocuments({ userId }),
    Customer.find({ userId }).select("createdAt").lean(),
    Interaction.find({ userId }).select("date").lean(),
    Interaction.aggregate([
      { $match: interactionMatch },
      { $group: { _id: "$type", count: { $sum: 1 } } },
    ]),
    Interaction.aggregate([
      { $match: interactionMatch },
      { $group: { _id: "$customerId", count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 5 },
    ]),
  ]);

  const customerDates = toDateArray(customerDatesRaw, "createdAt");
  const interactionDates = toDateArray(interactionDatesRaw, "date");

  const rangeCustomerCount = threshold
    ? customerDates.filter((date) => date >= threshold).length
    : customerDates.length;
  const rangeInteractionCount = threshold
    ? interactionDates.filter((date) => date >= threshold).length
    : interactionDates.length;

  const typeMap = new Map(typeRows.map((row) => [row._id, row.count]));
  const typeBreakdown = interactionTypes.map((type) => ({
    type,
    count: typeMap.get(type) ?? 0,
  }));

  const topIds = topRows.map((row) => row._id);
  const topCustomersDocs =
    topIds.length > 0
      ? await Customer.find({ _id: { $in: topIds }, userId }).lean()
      : [];
  const customerMap = new Map(
    topCustomersDocs.map((customer) => [String(customer._id), customer]),
  );
  const topCustomers = topRows
    .map((row) => {
      const customer = customerMap.get(String(row._id));
      return customer
        ? { customer: serializeCustomer(customer), count: row.count }
        : null;
    })
    .filter(Boolean);

  return {
    range,
    days,
    kpis: {
      totalCustomers,
      activeCustomers,
      inactiveCustomers: totalCustomers - activeCustomers,
      newCustomersLast30Days,
      totalInteractions,
      rangeCustomers: rangeCustomerCount,
      rangeInteractions: rangeInteractionCount,
    },
    customerSeries: buildTimeSeries(customerDates, days, now),
    interactionSeries: buildTimeSeries(interactionDates, days, now),
    typeBreakdown,
    topCustomers,
  };
}
