import { ApiError } from "./client";

const FIELD_LABELS = {
  fullName: "نام و نام خانوادگی",
  email: "ایمیل",
  phone: "شماره تماس",
  password: "رمز عبور",
  identifier: "ایمیل یا شماره موبایل",
  name: "نام مشتری",
  status: "وضعیت",
  customerId: "مشتری",
  type: "نوع تعامل",
  note: "توضیحات",
  date: "تاریخ",
  ownerName: "نام مدیر",
  businessName: "نام کسب‌وکار",
  notifyOnCustomer: "اعلان مشتری جدید",
  notifyOnInteraction: "اعلان تعامل جدید",
};

const MESSAGE_MAP = new Map([
  ["Invalid credentials", "ایمیل/شماره موبایل یا رمز عبور اشتباه است."],
  ["Authentication required", "نشست شما منقضی شده است. لطفاً دوباره وارد شوید."],
  ["Email or phone number is already registered", "این ایمیل یا شماره موبایل قبلاً ثبت شده است."],
  ["A customer with this phone number already exists", "مشتری دیگری با این شماره تماس ثبت شده است."],
  ["Customer not found", "مشتری موردنظر پیدا نشد."],
  ["Interaction not found", "تعامل موردنظر پیدا نشد."],
  ["Notification not found", "اعلان موردنظر پیدا نشد."],
  ["User not found", "حساب کاربری شما پیدا نشد."],
  ["Too many authentication attempts, please try again later", "تعداد تلاش‌ها بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید."],
  ["Internal Server Error", "خطای غیرمنتظره‌ای در سرور رخ داد. لطفاً دوباره تلاش کنید."],
  ["Invalid JSON payload", "درخواست ارسال‌شده معتبر نیست."],
  ["At least one field is required", "حداقل یک مورد برای ذخیره لازم است."],
  ["Invalid email address", "ایمیل واردشده معتبر نیست."],
  ["Invalid phone number", "شماره تماس معتبر نیست."],
  ["Invalid date", "تاریخ واردشده معتبر نیست."],
  ["Invalid identifier", "شناسه واردشده معتبر نیست."],
  ["Invalid option", "مقدار انتخاب‌شده معتبر نیست."],
  ["Password is required", "رمز عبور الزامی است."],
  ["Full name must be at least 2 characters", "نام و نام خانوادگی باید حداقل ۲ حرف باشد."],
  ["Full name must be at most 50 characters", "نام و نام خانوادگی نباید بیشتر از ۵۰ حرف باشد."],
  ["Password must be at least 8 characters", "رمز عبور باید حداقل ۸ کاراکتر باشد."],
  ["Password must be at most 128 characters", "رمز عبور نباید بیشتر از ۱۲۸ کاراکتر باشد."],
  ["Customer name must be at least 2 characters", "نام مشتری باید حداقل ۲ حرف باشد."],
  ["Customer name must be at most 100 characters", "نام مشتری نباید بیشتر از ۱۰۰ حرف باشد."],
  ["Note must be at most 600 characters", "توضیحات نباید بیشتر از ۶۰۰ حرف باشد."],
  ["Owner name must be at most 60 characters", "نام مدیر نباید بیشتر از ۶۰ حرف باشد."],
  ["Business name must be at most 80 characters", "نام کسب‌وکار نباید بیشتر از ۸۰ حرف باشد."],
]);

function translateIssue(issue) {
  const message = issue?.message ?? "";

  if (MESSAGE_MAP.has(message)) {
    return MESSAGE_MAP.get(message);
  }

  const label = FIELD_LABELS[issue?.field];

  if (label) {
    return `${label}: مقدار واردشده معتبر نیست.`;
  }

  return message;
}

export function getApiErrorMessage(error, fallback = "خطایی در ارتباط با سرور رخ داد.") {
  if (!(error instanceof ApiError)) {
    if (error?.name === "AbortError") return fallback;
    return fallback;
  }

  if (error.status === 0) {
    return "ارتباط با سرور برقرار نشد. لطفاً از روشن بودن سرور و اتصال شبکه مطمئن شوید.";
  }

  if (error.status === 401) {
    if (error.message === "Invalid credentials") {
      return "ایمیل/شماره موبایل یا رمز عبور اشتباه است.";
    }

    return "نشست شما منقضی شده است. لطفاً دوباره وارد شوید.";
  }

  if (error.status === 429) {
    return "تعداد تلاش‌ها بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید.";
  }

  if (error.message === "Validation failed" && error.errors?.length > 0) {
    return translateIssue(error.errors[0]);
  }

  if (MESSAGE_MAP.has(error.message)) {
    return MESSAGE_MAP.get(error.message);
  }

  if (error.errors?.length > 0) {
    return translateIssue(error.errors[0]);
  }

  return fallback;
}
