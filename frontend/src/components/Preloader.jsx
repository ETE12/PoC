function Preloader() {
  return (
    <div className="fullscreen-loader">
      <div className="loader-card">
        <div className="loader-spinner" />
        <div>
          <div style={{ fontSize: "0.9rem", fontWeight: 500 }}>
            Procesando tu solicitud…
          </div>
          <div className="text-muted" style={{ fontSize: "0.75rem" }}>
            Esto puede tardar unos segundos. No cierres la ventana.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Preloader;
