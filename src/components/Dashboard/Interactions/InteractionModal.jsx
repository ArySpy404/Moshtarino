import { useState } from "react";
import Modal from "../../ui/Modal";
import { INTERACTION_TYPES } from "../../../data/constants";
import { inputValueToIso, todayInputValue } from "../../../utils/format";

export default function InteractionModal({
  customers = [],
  initialCustomerId = "",
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    customerId:
      initialCustomerId || (customers.length > 0 ? customers[0].id : ""),
    type: INTERACTION_TYPES[0].value,
    date: todayInputValue(),
    note: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!form.customerId) {
      setError("انتخاب مشتری الزامی است.");
      return;
    }

    if (!form.date) {
      setError("تاریخ تعامل را وارد کنید.");
      return;
    }

    const isoDate = inputValueToIso(form.date);
    if (!isoDate) {
      setError("تاریخ تعامل معتبر نیست.");
      return;
    }

    setError("");
    setSubmitting(true);

    let result;

    try {
      result = await onSubmit({
        customerId: form.customerId,
        type: form.type,
        date: isoDate,
        note: form.note,
      });
    } catch {
      result = { ok: false, error: "ثبت تعامل ممکن نشد." };
    }

    setSubmitting(false);

    if (result && result.ok === false) {
      setError(result.error || "ثبت تعامل ممکن نشد.");
      return;
    }

    onClose();
  };

  return (
    <Modal
      title="ثبت تعامل جدید"
      titleId="interaction-modal-title"
      onClose={onClose}
    >
      <form className="crm-form-stack" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="crm-notice crm-notice-error" role="alert">
            {error}
          </div>
        )}

        <div className="crm-field">
          <label htmlFor="interaction-customer">مشتری</label>
          <select
            id="interaction-customer"
            name="customerId"
            value={form.customerId}
            onChange={handleChange}
            required
          >
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
              </option>
            ))}
          </select>
        </div>

        <div className="crm-form-grid">
          <div className="crm-field">
            <label htmlFor="interaction-type">نوع تعامل</label>
            <select
              id="interaction-type"
              name="type"
              value={form.type}
              onChange={handleChange}
            >
              {INTERACTION_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="crm-field">
            <label htmlFor="interaction-date">تاریخ تعامل</label>
            <input
              id="interaction-date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="crm-field">
          <label htmlFor="interaction-note">توضیحات (اختیاری)</label>
          <textarea
            id="interaction-note"
            name="note"
            value={form.note}
            onChange={handleChange}
            placeholder="خلاصه‌ای از نتیجه تماس، جلسه یا پیام..."
            maxLength={600}
          />
          <p className="crm-field-hint">
            {form.note.trim().length > 0
              ? `${form.note.trim().length} از ۶۰۰ حرف`
              : "می‌توانید این بخش را خالی بگذارید."}
          </p>
        </div>

        <div className="crm-modal-footer">
          <button
            type="submit"
            className="crm-btn crm-btn-primary"
            disabled={submitting}
          >
            {submitting ? "در حال ثبت..." : "ثبت تعامل"}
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
