import { useState } from "react";
import Modal from "../../ui/Modal";
import { isValidEmail, isValidPhone } from "../../../data/validation";

export default function AddCustomerModal({ customer = null, onClose, onSubmit }) {
  const isEdit = Boolean(customer);

  const [form, setForm] = useState({
    name: customer?.name ?? "",
    phone: customer?.phone ?? "",
    email: customer?.email ?? "",
    status: customer?.status ?? "active",
  });
  const [error, setError] = useState("");
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleBlur = (event) => {
    setTouched((prev) => ({ ...prev, [event.target.name]: true }));
  };

  const fieldErrors = {
    name:
      touched.name && form.name.trim().length > 0 && form.name.trim().length < 2
        ? "نام باید حداقل ۲ حرف باشد."
        : "",
    phone:
      touched.phone && form.phone.trim() && !isValidPhone(form.phone)
        ? "شماره تماس معتبر نیست."
        : "",
    email:
      touched.email && form.email.trim() && !isValidEmail(form.email)
        ? "ایمیل معتبر نیست."
        : "",
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!form.name.trim() || !form.phone.trim()) {
      setError("نام مشتری و شماره تماس الزامی هستند.");
      return;
    }

    if (!isValidPhone(form.phone)) {
      setError("شماره تماس معتبر نیست.");
      return;
    }

    if (!isValidEmail(form.email)) {
      setError("ایمیل واردشده معتبر نیست.");
      return;
    }

    setError("");
    setSubmitting(true);

    let result;

    try {
      result = await onSubmit({
        name: form.name,
        phone: form.phone,
        email: form.email,
        status: form.status,
      });
    } catch {
      result = { ok: false, error: "ثبت اطلاعات ممکن نشد." };
    }

    setSubmitting(false);

    if (result && result.ok === false) {
      setError(result.error || "ثبت اطلاعات ممکن نشد.");
      return;
    }

    onClose();
  };

  return (
    <Modal
      title={isEdit ? "ویرایش اطلاعات مشتری" : "افزودن مشتری جدید"}
      titleId="customer-modal-title"
      onClose={onClose}
    >
      <form className="crm-form-stack" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="crm-notice crm-notice-error" role="alert">
            {error}
          </div>
        )}

        <div className="crm-field">
          <label htmlFor="customer-name">نام و نام خانوادگی</label>
          <input
            id="customer-name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="نام مشتری را وارد کنید"
            autoComplete="name"
            aria-invalid={fieldErrors.name ? "true" : undefined}
            required
          />
          {fieldErrors.name && (
            <p className="crm-field-hint">{fieldErrors.name}</p>
          )}
        </div>

        <div className="crm-field">
          <label htmlFor="customer-phone">شماره تماس</label>
          <input
            id="customer-phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="شماره تماس را وارد کنید"
            autoComplete="tel"
            inputMode="tel"
            aria-invalid={fieldErrors.phone ? "true" : undefined}
            required
          />
          {fieldErrors.phone && (
            <p className="crm-field-hint">{fieldErrors.phone}</p>
          )}
        </div>

        <div className="crm-field">
          <label htmlFor="customer-email">ایمیل</label>
          <input
            id="customer-email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="example@email.com"
            autoComplete="email"
            aria-invalid={fieldErrors.email ? "true" : undefined}
          />
          {fieldErrors.email && (
            <p className="crm-field-hint">{fieldErrors.email}</p>
          )}
        </div>

        <div className="crm-field">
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

        <div className="crm-modal-footer">
          <button
            type="submit"
            className="crm-btn crm-btn-primary"
            disabled={submitting}
          >
            {submitting
              ? "در حال ذخیره..."
              : isEdit
                ? "ذخیره تغییرات"
                : "ثبت مشتری"}
          </button>

          <button
            type="button"
            className="crm-btn crm-btn-outline"
            onClick={onClose}
            disabled={submitting}
          >
            انصراف
          </button>
        </div>
      </form>
    </Modal>
  );
}
