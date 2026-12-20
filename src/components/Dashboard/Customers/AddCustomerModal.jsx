import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

function formatToday() {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

function createCustomerId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return Date.now().toString(36);
}

export default function AddCustomerModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    status: "active",
  });
  const nameInputRef = useRef(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const name = form.name.trim();
    const phone = form.phone.trim();

    if (!name || !phone) return;

    onSubmit({
      id: createCustomerId(),
      name,
      phone,
      email: form.email.trim(),
      status: form.status,
      createdAt: new Date().toISOString(),
      lastActivity: formatToday(),
    });
  };

  return (
    <div
      className="customers-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="customers-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-customer-title"
      >
        <div className="customers-modal-header">
          <h2 id="add-customer-title">افزودن مشتری جدید</h2>

          <button
            type="button"
            className="customers-modal-close"
            onClick={onClose}
            aria-label="بستن"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <form className="customers-form" onSubmit={handleSubmit}>
          <div className="customers-field">
            <label htmlFor="customer-name">نام و نام خانوادگی</label>
            <input
              ref={nameInputRef}
              id="customer-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="نام مشتری را وارد کنید"
              autoComplete="name"
              required
            />
          </div>

          <div className="customers-field">
            <label htmlFor="customer-phone">شماره تماس</label>
            <input
              id="customer-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="شماره تماس را وارد کنید"
              autoComplete="tel"
              inputMode="tel"
              required
            />
          </div>

          <div className="customers-field">
            <label htmlFor="customer-email">ایمیل</label>
            <input
              id="customer-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="example@email.com"
              autoComplete="email"
            />
          </div>

          <div className="customers-field">
            <label htmlFor="customer-status">وضعیت</label>
            <select
              id="customer-status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
            </select>
          </div>

          <div className="customers-modal-actions">
            <button
              type="submit"
              className="customers-btn customers-btn-primary"
            >
              ثبت مشتری
            </button>

            <button
              type="button"
              className="customers-btn customers-btn-outline"
              onClick={onClose}
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
