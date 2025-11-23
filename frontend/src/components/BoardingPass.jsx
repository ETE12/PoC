function BoardingPass({ ticket }) {
  if (!ticket) {
    return (
      <div>
        <div className="ticket-header">
          <div>
            <div className="ticket-title">Tu pase de abordar</div>
            <div className="ticket-meta">Se generará cuando completes el pago.</div>
          </div>
        </div>
        <div style={{ fontSize: "0.78rem", color: "var(--color-text-soft)" }}>
          Completa los datos de vuelo, pasajero y pago para ver una vista previa del
          boleto electrónico.
        </div>
      </div>
    );
  }

  const from = ticket.originCode || ticket.origin || "CGK";
  const to = ticket.destinationCode || ticket.destination || "LGA";

  return (
    <>
      <div className="ticket-header">
        <div>
          <div className="ticket-title">Boarding Pass</div>
          <div className="ticket-meta">
            {ticket.airlineName || "TickeAir Virtual Airlines"}
          </div>
        </div>
        <span className="badge">
          {ticket.status === "PAID" ? "Confirmed" : "Pending"}
        </span>
      </div>

      <div className="ticket-route">
        <div className="ticket-airport">
          <div className="ticket-airport-code">{from}</div>
          <div className="ticket-airport-name">{ticket.originName || "Origen"}</div>
        </div>
        <div className="ticket-plane">✈︎</div>
        <div className="ticket-airport" style={{ textAlign: "right" }}>
          <div className="ticket-airport-code">{to}</div>
          <div className="ticket-airport-name">
            {ticket.destinationName || "Destino"}
          </div>
        </div>
      </div>

      <div className="ticket-info-grid">
        <div>
          <div className="ticket-label">Pasajero</div>
          <div className="ticket-value">
            {ticket.passengerName || "Por asignar"}
          </div>
        </div>
        <div>
          <div className="ticket-label">Fecha</div>
          <div className="ticket-value">
            {ticket.departureDate || "Por definir"}
          </div>
        </div>
        <div>
          <div className="ticket-label">Hora</div>
          <div className="ticket-value">
            {ticket.departureTime || ticket.departureHour || "--:--"}
          </div>
        </div>
      </div>

      <div className="ticket-info-grid">
        <div>
          <div className="ticket-label">Vuelo</div>
          <div className="ticket-value">{ticket.flightCode || "TK-0001"}</div>
        </div>
        <div>
          <div className="ticket-label">Asiento</div>
          <div className="ticket-value">{ticket.seat || "Por asignar"}</div>
        </div>
        <div>
          <div className="ticket-label">Clase</div>
          <div className="ticket-value">
            {ticket.cabinClass || ticket.class || "Economy"}
          </div>
        </div>
      </div>

      <div className="ticket-divider" />

      <div className="ticket-barcode" />

      <div className="ticket-footer-row">
        <span>Reserva #{ticket.orderId || ticket.id || "---"}</span>
        <span>
          {ticket.totalAmount
            ? `$${Number(ticket.totalAmount).toFixed(2)} USD`
            : ""}
        </span>
      </div>
    </>
  );
}

export default BoardingPass;
