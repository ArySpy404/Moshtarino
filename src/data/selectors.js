import { monthSeries, startOfDay, toDate } from "../utils/format";

const NEW_CUSTOMER_DAYS = 30;

function dayFormatter() {
  return new Intl.DateTimeFormat("fa-IR", { day: "numeric", month: "short" });
}

export function isNewCustomer(customer, now = new Date()) {
  const createdAt = toDate(customer.createdAt);
  if (!createdAt) return false;

  const threshold = new Date(now);
  threshold.setDate(threshold.getDate() - NEW_CUSTOMER_DAYS);
  threshold.setHours(0, 0, 0, 0);

  return createdAt >= threshold;
}

export function getCustomerInteractions(customerId, interactions = []) {
  return interactions
    .filter((interaction) => interaction.customerId === customerId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

export function getLastActivity(customer, interactions = []) {
  const customerInteractions = getCustomerInteractions(customer.id, interactions);
  if (customerInteractions.length === 0) return null;

  return customerInteractions[0].date;
}

export function getCustomerStats(customers = [], interactions = []) {
  return {
    total: customers.length,
    active: customers.filter((customer) => customer.status === "active").length,
    inactive: customers.filter((customer) => customer.status !== "active").length,
    new: customers.filter((customer) => isNewCustomer(customer)).length,
    interactions: interactions.length,
  };
}

export function getInteractionTypeBreakdown(interactions = [], types = []) {
  return types.map((type) => ({
    ...type,
    count: interactions.filter((interaction) => interaction.type === type.value)
      .length,
  }));
}

export function getTopCustomers(customers = [], interactions = [], limit = 5) {
  return customers
    .map((customer) => ({
      customer,
      count: interactions.filter(
        (interaction) => interaction.customerId === customer.id,
      ).length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function filterByDays(items = [], days, dateKey = "createdAt") {
  if (!days) return items;

  const threshold = new Date();
  threshold.setDate(threshold.getDate() - days);
  threshold.setHours(0, 0, 0, 0);

  return items.filter((item) => {
    const date = toDate(item[dateKey]);
    return date && date >= threshold;
  });
}

/**
 * Builds real time buckets from stored records.
 * - 7-day range -> daily buckets
 * - 30/90-day ranges -> last 6 monthly buckets clipped to the range
 * - null range (all time) -> monthly buckets from earliest record to now
 * - omitted range -> last 6 monthly buckets
 */
export function buildTimeSeries(items = [], dateKey = "createdAt", rangeDays = undefined, now = new Date()) {
  if (rangeDays && rangeDays <= 7) {
    const formatter = dayFormatter();
    const buckets = [];

    for (let offset = rangeDays - 1; offset >= 0; offset -= 1) {
      const day = new Date(now);
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - offset);

      const nextDay = new Date(day);
      nextDay.setDate(nextDay.getDate() + 1);

      buckets.push({
        key: day.toISOString(),
        label: formatter.format(day),
        start: day,
        end: nextDay,
      });
    }

    return buckets.map((bucket) => ({
      key: bucket.key,
      label: bucket.label,
      count: items.filter((item) => {
        const date = toDate(item[dateKey]);
        return date && date >= bucket.start && date < bucket.end;
      }).length,
    }));
  }

  if (rangeDays === null) {
    const dates = items
      .map((item) => toDate(item[dateKey]))
      .filter(Boolean)
      .filter((date) => date <= now);

    if (dates.length > 0) {
      const earliest = new Date(
        Math.min(...dates.map((date) => date.getTime())),
      );
      const startMonth = new Date(
        earliest.getFullYear(),
        earliest.getMonth(),
        1,
      );
      const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthCount =
        (currentMonth.getFullYear() - startMonth.getFullYear()) * 12 +
        (currentMonth.getMonth() - startMonth.getMonth()) +
        1;

      return monthSeries(Math.max(1, monthCount), now).map((bucket) => ({
        key: bucket.key,
        label: bucket.label,
        count: items.filter((item) => {
          const date = toDate(item[dateKey]);
          return date && date >= bucket.start && date < bucket.end;
        }).length,
      }));
    }

    return monthSeries(6, now).map((bucket) => ({
      key: bucket.key,
      label: bucket.label,
      count: 0,
    }));
  }

  const threshold = rangeDays ? new Date(now) : null;
  if (threshold) {
    threshold.setDate(threshold.getDate() - rangeDays);
    threshold.setHours(0, 0, 0, 0);
  }

  return monthSeries(6, now).map((bucket) => ({
    key: bucket.key,
    label: bucket.label,
    count: items.filter((item) => {
      const date = toDate(item[dateKey]);
      if (!date || date < bucket.start || date >= bucket.end) return false;
      return !threshold || date >= threshold;
    }).length,
  }));
}

export { startOfDay };
