import "../../styles/StatusScreen.css";

export default function StatusScreen({
  title,
  description,
  actionLabel,
  onAction,
  loading = false,
}) {
  return (
    <div className="status-screen" dir="rtl">
      <div className="status-card" role="status">
        {loading && <span className="status-spinner" aria-hidden="true" />}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {actionLabel && onAction && (
          <button
            type="button"
            className="status-action"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
