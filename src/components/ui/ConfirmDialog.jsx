import Modal from "./Modal";

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = "تأیید",
  cancelLabel = "انصراف",
  tone = "danger",
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      title={title}
      titleId="crm-confirm-title"
      size="sm"
      onClose={loading ? undefined : onCancel}
      footer={
        <>
          <button
            type="button"
            className={`crm-btn ${
              tone === "danger" ? "crm-btn-danger" : "crm-btn-primary"
            }`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "در حال انجام..." : confirmLabel}
          </button>

          <button
            type="button"
            className="crm-btn crm-btn-outline"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </button>
        </>
      }
    >
      <p className="crm-confirm-message">{message}</p>
    </Modal>
  );
}
