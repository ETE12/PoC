import { useMemo, useState } from "react";
import CreateOrder from "./pages/CreateOrder.jsx";
import Purchase from "./pages/Purchase.jsx";
import Pay from "./pages/Pay.jsx";
import SuccessModal from "./components/SuccessModal.jsx";
import BoardingPass from "./components/BoardingPass.jsx";
import Preloader from "./components/Preloader.jsx";
import ProgressBar from "./components/ProgressBar.jsx";

const STEP_CREATE = 0;
const STEP_PURCHASE = 1;
const STEP_PAY = 2;
const STEP_TICKET = 3;

function App() {
  const [step, setStep] = useState(STEP_CREATE);
  const [isLoading, setIsLoading] = useState(false);

  const [orderDraft, setOrderDraft] = useState(null);
  const [orderConfirmed, setOrderConfirmed] = useState(null);
  const [ticketData, setTicketData] = useState(null);

  const [modal, setModal] = useState(null); 
  const progress = useMemo(() => {
    switch (step) {
      case STEP_CREATE:
        return 25;
      case STEP_PURCHASE:
        return 50;
      case STEP_PAY:
        return 75;
      case STEP_TICKET:
        return 100;
      default:
        return 0;
    }
  }, [step]);

  const resetApp = () => {
    setStep(STEP_CREATE);
    setOrderDraft(null);
    setOrderConfirmed(null);
    setTicketData(null);
    setModal(null);
  };

  const handleCreateOrderDone = (draft) => {
    setOrderDraft(draft);
    setStep(STEP_PURCHASE);
  };

  const handlePurchaseConfirmed = (order) => {
    setOrderConfirmed(order);
    setStep(STEP_PAY);
  };

  const handlePaymentSuccess = ({ ticket, pdfUrl }) => {
    setTicketData(ticket);
    setStep(STEP_TICKET);
    setModal({
      type: "success",
      title: "Pago realizado con éxito",
      message:
        "Tu boleto está listo. Puedes descargar el PDF ahora mismo o hacerlo más tarde desde tu bandeja de correo.",
      showDownload: true,
      onDownload: () => {
        if (pdfUrl) window.open(pdfUrl, "_blank");
      },
      onAccept: () => {
        resetApp(); 
      },
    });
  };

  const handleError = (message) => {
    setModal({
      type: "error",
      title: "Ocurrió un problema",
      message,
      showDownload: false,
      onAccept: () => setModal(null),
    });
  };

  return (
    <div className="app-root">
      {isLoading && <Preloader />}

      {/* HEADER */}
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-brand">
            <div className="brand-logo">TB</div>
            <div>
              <div className="brand-text-main">TICKETAIR BOOKING</div>
              <div className="brand-text-sub">
                Boletos aéreos · Powered by Visa Sandbox
              </div>
            </div>
          </div>
          <div className="app-header-actions">
            <span className="chip">Ayuda</span>
            <span className="chip">Soporte 24/7</span>
          </div>
        </div>
      </header>

      {/* CONTENIDO */}
      <main className="app-main">
        <div className="app-shell">
          <div className="app-card">
            <div className="progress-shell">
              <ProgressBar
                value={progress}
                step={step}
                steps={[
                  "Datos de vuelo",
                  "Pasajero",
                  "Pago",
                  "Boleto listo",
                ]}
              />
            </div>

            <div className="app-card-inner">
              <section className="left-column">
                {step === STEP_CREATE && (
                  <CreateOrder
                    onNext={handleCreateOrderDone}
                    onError={handleError}
                    setLoading={setIsLoading}
                  />
                )}
                {step === STEP_PURCHASE && (
                  <Purchase
                    draft={orderDraft}
                    onBack={() => setStep(STEP_CREATE)}
                    onNext={handlePurchaseConfirmed}
                    onError={handleError}
                    setLoading={setIsLoading}
                  />
                )}
                {step === STEP_PAY && (
                  <Pay
                    order={orderConfirmed}
                    onBack={() => setStep(STEP_PURCHASE)}
                    onSuccess={handlePaymentSuccess}
                    onError={handleError}
                    setLoading={setIsLoading}
                  />
                )}
                {step === STEP_TICKET && ticketData && (
                  <div className="form-card">
                    <div className="form-card-header">
                      <div>
                        <div className="form-card-title">Tu boleto está listo</div>
                        <p className="form-card-sub">
                          Guarda tu pase de abordar o descárgalo como PDF.
                        </p>
                      </div>
                    </div>
                    <button
                      className="btn btn-primary"
                      type="button"
                      onClick={() => resetApp()}
                    >
                      Volver al inicio
                    </button>
                  </div>
                )}
              </section>

              <aside className="right-column">
                <div className="ticket-card">
                  <BoardingPass ticket={ticketData || orderConfirmed || orderDraft} />
                </div>

                {step === STEP_PAY && orderConfirmed && (
                  <div className="form-card">
                    <div className="form-card-header">
                      <div>
                        <div className="form-card-title">Resumen de pago</div>
                        <div className="form-card-sub">
                          Revísalo antes de confirmar la transacción.
                        </div>
                      </div>
                      <span className="badge">
                        Total&nbsp;$
                        {orderConfirmed.totalAmount?.toFixed
                          ? orderConfirmed.totalAmount.toFixed(2)
                          : orderConfirmed.totalAmount || "0.00"}
                        &nbsp;USD
                      </span>
                    </div>
                    <div className="ticket-info-grid">
                      <div>
                        <div className="ticket-label">Pasajero</div>
                        <div className="ticket-value">
                          {orderConfirmed.passengerName || "Por definir"}
                        </div>
                      </div>
                      <div>
                        <div className="ticket-label">Vuelo</div>
                        <div className="ticket-value">
                          {orderConfirmed.flightCode || "---"}
                        </div>
                      </div>
                      <div>
                        <div className="ticket-label">Fecha</div>
                        <div className="ticket-value">
                          {orderConfirmed.departureDate || "---"}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </aside>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER (siempre pegado abajo) */}
      <footer className="app-footer">
        <div className="app-footer-inner">
          <span>© {new Date().getFullYear()} TickeAir Labs. Demo educativa.</span>
          <span className="text-seperate-footer">
            Proyecto PoC · Universidad · Integración Visa Developer
          </span>
        </div>
      </footer>

      {modal && (
        <SuccessModal
          type={modal.type}
          title={modal.title}
          message={modal.message}
          showDownload={modal.showDownload}
          onDownload={modal.onDownload}
          onAccept={modal.onAccept}
        />
      )}
    </div>
  );
}

export default App;
