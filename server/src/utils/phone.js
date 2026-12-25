const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function normalizeDigits(value = "") {
  if (value === null || value === undefined) return "";

  return String(value)
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
    .trim();
}

export function normalizePhone(value = "") {
  return normalizeDigits(value).replace(/[\s()-]/g, "");
}

export function isValidPhone(value = "") {
  return /^\+?\d{7,15}$/.test(String(value));
}
