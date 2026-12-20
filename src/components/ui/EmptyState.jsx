export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  compact = false,
}) {
  return (
    <div className={`crm-empty ${compact ? "crm-empty-compact" : ""}`.trim()}>
      {Icon && (
        <div className="crm-empty-icon" aria-hidden="true">
          <Icon size={compact ? 22 : 26} strokeWidth={1.7} />
        </div>
      )}

      <h3>{title}</h3>

      {description && <p>{description}</p>}

      {action}
    </div>
  );
}
