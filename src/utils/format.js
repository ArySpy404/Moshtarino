const faDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

const faShortDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const faMonthFormatter = new Intl.DateTimeFormat("fa-IR", {
  month: "short",
  year: "2-digit",
});

const faNumberFormatter = new Intl.NumberFormat("fa-IR");

export function toDate(value) {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value) {
  const date = toDate(value);
  return date ? faDateFormatter.format(date) : "—";
}

export function formatShortDate(value) {
  const date = toDate(value);
  return date ? faShortDateFormatter.format(date) : "—";
}

export function formatMonth(value) {
  const date = toDate(value);
  return date ? faMonthFormatter.format(date) : "—";
}

export function formatNumber(value) {
  return faNumberFormatter.format(Number(value) || 0);
}

export function formatPercent(part, total) {
  if (!total) return "—";
  return `${faNumberFormatter.format(Math.round((part / total) * 100))}٪`;
}

export function todayInputValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function inputValueToIso(value) {
  if (!value) return null;

  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function isoToInputValue(value) {
  const date = toDate(value);
  if (!date) return "";

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function startOfDay(value) {
  const date = toDate(value);
  if (!date) return null;

  date.setHours(0, 0, 0, 0);
  return date;
}

export function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

export function monthKey(value) {
  const date = toDate(value);
  if (!date) return "";

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function monthSeries(count, endDate = new Date()) {
  const series = [];
  const cursor = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

  for (let index = count - 1; index >= 0; index -= 1) {
    const monthDate = new Date(cursor.getFullYear(), cursor.getMonth() - index, 1);
    series.push({
      key: monthKey(monthDate),
      label: formatMonth(monthDate),
      start: monthDate,
      end: new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1),
    });
  }

  return series;
}

export function isSameDay(a, b) {
  const dateA = toDate(a);
  const dateB = toDate(b);

  if (!dateA || !dateB) return false;

  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}
