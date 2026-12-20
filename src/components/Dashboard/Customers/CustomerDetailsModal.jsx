import { useEffect } from "react";
import { X } from "lucide-react";

export default function CustomerDetailsModal({ customer, onClose }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const isActive = customer.status === "active";

  const rows = [
    { label: "نام مشتری", value: customer.name || "—" },
    { label: "شماره تماس", value: customer.phone || "—", ltr: true },
    { label: "ایمیل", value: customer.email || "—", ltr: true },
    { label: "آخرین فعالیت", value: customer.lastActivity || "—" },
  ];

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
        aria-labelledby="customer-details-title"
      >
        <div className="customers-modal-header">
          <h2 id="customer-details-title">اطلاعات مشتری</h2>

          <button
            type="button"
            className="customers-modal-close"
            onClick={onClose}
            aria-label="بستن"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <dl className="customer-details">
          {rows.map((row) => (
            <div className="customer-details-row" key={row.label}>
              <dt>{row.label}</dt>
              <dd
                className={row.ltr ? "customer-ltr" : undefined}
                dir={row.ltr ? "ltr" : undefined}
              >
                {row.value}
              </dd>
            </div>
          ))}

          <div className="customer-details-row">
            <dt>وضعیت</dt>
            <dd>
              <span
                className={`customer-status-badge ${
                  isActive ? "active" : "inactive"
                }`}
              >
                {isActive ? "فعال" : "غیرفعال"}
              </span>
            </dd>
          </div>
        </dl>

        <button
          type="button"
          className="customers-btn customers-btn-outline customers-modal-full-btn"
          onClick={onClose}
        >
          بستن
        </button>
      </div>
    </div>
  );
}
