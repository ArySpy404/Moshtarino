import Modal from "../../ui/Modal";
import { getCustomerInteractions, getLastActivity } from "../../../data/selectors";
import { getInteractionType } from "../../../data/constants";
import { formatDate, formatShortDate } from "../../../utils/format";
import { Pencil } from "lucide-react";

export default function CustomerDetailsModal({
  customer,
  interactions = [],
  onClose,
  onEdit,
}) {
  if (!customer) return null;

  const isActive = customer.status === "active";
  const lastActivity = getLastActivity(customer, interactions);
  const customerInteractions = getCustomerInteractions(customer.id, interactions);

  const rows = [
    { label: "نام مشتری", value: customer.name || "—" },
    { label: "شماره تماس", value: customer.phone || "—", ltr: true },
    { label: "ایمیل", value: customer.email || "—", ltr: true },
    { label: "تاریخ ثبت", value: formatDate(customer.createdAt) },
    {
      label: "آخرین فعالیت",
      value: lastActivity ? formatShortDate(lastActivity) : "—",
    },
  ];

  return (
    <Modal title="اطلاعات مشتری" titleId="customer-details-title" onClose={onClose}>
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

      {customerInteractions.length > 0 && (
        <div className="customer-details-interactions">
          <h3>تعاملات این مشتری</h3>

          <div className="crm-list">
            {customerInteractions.slice(0, 5).map((interaction) => {
              const type = getInteractionType(interaction.type);
              const Icon = type.icon;

              return (
                <div className="crm-list-item" key={interaction.id}>
                  <div className={`crm-list-icon tone-${type.tone}`}>
                    <Icon size={17} aria-hidden="true" />
                  </div>

                  <div className="crm-list-body">
                    <strong>{type.label}</strong>
                    <div className="crm-list-meta">
                      <span>{formatShortDate(interaction.date)}</span>
                    </div>
                    {interaction.note && <p>{interaction.note}</p>}
                  </div>
                </div>
              );
            })}
          </div>

          {customerInteractions.length > 5 && (
            <p className="crm-field-hint">
              و {customerInteractions.length - 5} تعامل دیگر
            </p>
          )}
        </div>
      )}

      <div className="crm-modal-footer">
        {onEdit && (
          <button
            type="button"
            className="crm-btn crm-btn-outline"
            onClick={() => onEdit(customer)}
          >
            <Pencil size={16} aria-hidden="true" />
            ویرایش مشتری
          </button>
        )}

        <button
          type="button"
          className="crm-btn crm-btn-primary"
          onClick={onClose}
        >
          بستن
        </button>
      </div>
    </Modal>
  );
}
