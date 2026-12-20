import {
  Mail,
  MessageSquareText,
  Phone,
  UsersRound,
} from "lucide-react";

export const CUSTOMER_STATUS = {
  active: { value: "active", label: "فعال", tone: "active" },
  inactive: { value: "inactive", label: "غیرفعال", tone: "inactive" },
};

export const INTERACTION_TYPES = [
  {
    value: "call",
    label: "تماس تلفنی",
    icon: Phone,
    tone: "orange",
  },
  {
    value: "meeting",
    label: "جلسه",
    icon: UsersRound,
    tone: "blue",
  },
  {
    value: "message",
    label: "پیام",
    icon: MessageSquareText,
    tone: "green",
  },
  {
    value: "email",
    label: "ایمیل",
    icon: Mail,
    tone: "brown",
  },
];

export function getInteractionType(value) {
  return (
    INTERACTION_TYPES.find((type) => type.value === value) ??
    INTERACTION_TYPES[0]
  );
}

export const DATE_RANGES = [
  { value: "7", label: "۷ روز اخیر", days: 7 },
  { value: "30", label: "۳۰ روز اخیر", days: 30 },
  { value: "90", label: "۹۰ روز اخیر", days: 90 },
  { value: "all", label: "همه زمان‌ها", days: null },
];

export const PAGE_SIZE = 10;
