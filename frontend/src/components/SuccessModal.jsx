function SuccessModal({
  type = "success",
  title,
  message,
  showDownload = false,
  onDownload,
  onAccept,
}) {
  const isSuccess = type === "success";

  return (
    <div className="modal-backdrop">
      <div className="modal-card" role="dialog" aria-modal="true">
        <div className={isSuccess ? "alert alert-success" : "alert alert-error"}>
          <span style={{ fontSize: "1.1rem" }}>{isSuccess ? "✅" : "⚠️"}</span>
          <div>
            <div className="modal-title">{title}</div>
            <div className="modal-message">{message}</div>
          </div>
        </div>

        <div className="modal-actions">
          {showDownload && (
            <button
              type="button"
              className="btn btn-outline btn-icon"
              onClick={onDownload}
            >
              Descargar PDF
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary btn-icon"
            onClick={onAccept}
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}

export default SuccessModal;
