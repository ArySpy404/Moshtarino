export function normalizeDigits(value) {
  if (!value) return "";

  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

  return String(value)
    .replace(/[۰-۹]/g, (digit) => String(persianDigits.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .trim();
}

export function normalizePhone(value) {
  return normalizeDigits(value).replace(/[\s()-]/g, "");
}

export function isValidPhone(value) {
  const phone = normalizePhone(value);
  return /^\+?\d{7,15}$/.test(phone);
}

export function isValidEmail(value) {
  const email = String(value ?? "").trim();
  if (!email) return true;

  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function validateCustomer(input, customers = [], currentId = null) {
  const name = String(input.name ?? "").trim();
  const phone = normalizePhone(input.phone);
  const email = String(input.email ?? "").trim();
  const status = input.status === "inactive" ? "inactive" : "active";

  if (name.length < 2) {
    return { ok: false, error: "نام مشتری باید حداقل ۲ حرف باشد." };
  }

  if (!phone) {
    return { ok: false, error: "شماره تماس مشتری الزامی است." };
  }

  if (!isValidPhone(phone)) {
    return {
      ok: false,
      error: "شماره تماس معتبر نیست. فقط رقم، فاصله و علامت + مجاز است.",
    };
  }

  if (!isValidEmail(email)) {
    return { ok: false, error: "ایمیل واردشده معتبر نیست." };
  }

  const duplicate = customers.find(
    (customer) =>
      customer.id !== currentId && normalizePhone(customer.phone) === phone,
  );

  if (duplicate) {
    return {
      ok: false,
      error: `مشتری دیگری با این شماره تماس ثبت شده است (${duplicate.name}).`,
    };
  }

  return {
    ok: true,
    value: { name, phone, email, status },
  };
}

export function validateInteraction(input, customers = []) {
  const customerId = String(input.customerId ?? "");
  const type = String(input.type ?? "");
  const note = String(input.note ?? "").trim();
  const date = String(input.date ?? "");

  if (!customerId) {
    return { ok: false, error: "انتخاب مشتری الزامی است." };
  }

  if (!customers.some((customer) => customer.id === customerId)) {
    return { ok: false, error: "مشتری انتخاب‌شده وجود ندارد." };
  }

  if (!type) {
    return { ok: false, error: "نوع تعامل را انتخاب کنید." };
  }

  if (!date || Number.isNaN(new Date(date).getTime())) {
    return { ok: false, error: "تاریخ تعامل معتبر نیست." };
  }

  if (note.length > 600) {
    return { ok: false, error: "توضیحات تعامل نباید بیشتر از ۶۰۰ حرف باشد." };
  }

  return { ok: true, value: { customerId, type, note, date } };
}

export function validateSettings(input) {
  const ownerName = String(input.ownerName ?? "").trim();
  const businessName = String(input.businessName ?? "").trim();
  const email = String(input.email ?? "").trim();
  const phone = String(input.phone ?? "").trim();

  if (ownerName.length > 60) {
    return { ok: false, error: "نام مدیر نباید بیشتر از ۶۰ حرف باشد." };
  }

  if (businessName.length > 80) {
    return { ok: false, error: "نام کسب‌وکار نباید بیشتر از ۸۰ حرف باشد." };
  }

  if (!isValidEmail(email)) {
    return { ok: false, error: "ایمیل واردشده معتبر نیست." };
  }

  if (phone && !isValidPhone(phone)) {
    return { ok: false, error: "شماره تماس معتبر نیست." };
  }

  return {
    ok: true,
    value: { ownerName, businessName, email, phone },
  };
}
