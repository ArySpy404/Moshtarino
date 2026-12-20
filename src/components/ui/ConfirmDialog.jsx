import Modal from "./Modal";

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = "تأیید",
  cancelLabel = "انصراف",
  tone = "danger",
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      title={title}
      titleId="crm-confirm-title"
      size="sm"
      onClose={onCancel}
      footer={
        <>
          <button
            type="button"
            className={`crm-btn ${
              tone === "danger" ? "crm-btn-danger" : "crm-btn-primary"
            }`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>

          <button
            type="button"
            className="crm-btn crm-btn-outline"
            onClick={onCancel}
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
