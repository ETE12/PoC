import { useState } from "react";
import { payOrder, getPdfUrl } from "../api.js";

function Pay({ order, onBack, onSuccess, onError, setLoading }) {
  const [form, setForm] = useState({
    cardNumber: "",
    holderName: "",
    expMonth: "",
    expYear: "",
    cvv: "",
  });
  const [touched, setTouched] = useState({});

  if (!order) {
    return (
      <div className="form-card">
        <div className="alert alert-error">
          <span>⚠️</span>
          <div>No hay una orden lista para pagar.</div>
        </div>
        <button type="button" className="btn btn-outline" onClick={onBack}>
          Volver
        </button>
      </div>
    );
  }
  const errors = {};

  if (!/^\d{13,19}$/.test(form.cardNumber.replace(/\s+/g, ""))) {
    errors.cardNumber = "Ingresa un número de tarjeta válido (13–19 dígitos).";
  }
  if (!form.holderName || form.holderName.trim().length < 5) {
    errors.holderName = "Nombre del titular obligatorio.";
  }
  if (
    !/^\d{2}$/.test(form.expMonth) ||
    Number(form.expMonth) < 1 ||
    Number(form.expMonth) > 12
  ) {
    errors.expMonth = "Mes inválido.";
  }
  if (!/^\d{2}$/.test(form.expYear)) {
    errors.expYear = "Año inválido (formato AA).";
  }
  if (!/^\d{3,4}$/.test(form.cvv)) {
    errors.cvv = "CVV inválido.";
  }

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const hasErrors = Object.keys(errors).length > 0;
    if (hasErrors) {
      setTouched({
        cardNumber: true,
        holderName: true,
        expMonth: true,
        expYear: true,
        cvv: true,
      });
      return;
    }

    try {
      setLoading(true);

      const cardPayload = {
        number: form.cardNumber.replace(/\s+/g, ""),
        expMonth: form.expMonth,
        expYear: form.expYear,
        cvv: form.cvv,
      };

      const resp = await payOrder(order.id, cardPayload);

      const pdfUrl = getPdfUrl(order.id);

      onSuccess({
        ticket: {
          ...order,
          ...resp.order,
          passengerName: order.passengerName,
          totalAmount:
            order.totalAmount ??
            (resp.order?.amount_cents
              ? resp.order.amount_cents / 100
              : undefined),
        },
        pdfUrl,
      });
    } catch (err) {
      console.error(err);
      onError(
        "No fue posible procesar el pago. Revisa los datos o intenta más tarde."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card">
      <div className="form-card-header">
        <div>
          <div className="form-card-title">Pago seguro</div>
          <div className="form-card-sub">
            Completa los datos de tu tarjeta Visa. No se almacenará información
            sensible.
          </div>
        </div>
      </div>

      {/* Tarjeta visual (logo Visa sólo aquí) */}
      <div className="payment-card" style={{ marginBottom: 12 }}>
        <div className="payment-card-header">
          <div className="payment-chip" />
          <div className="payment-visa-logo">VISA</div>
        </div>
        <div
          style={{
            fontSize: "0.85rem",
            letterSpacing: "0.16em",
            marginBottom: 6,
          }}
        >
          {form.cardNumber
            ? form.cardNumber
                .replace(/[^\d]/g, "")
                .replace(/(\d{4})(?=\d)/g, "$1 ")
            : "•••• •••• •••• ••••"}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "0.75rem",
          }}
        >
          <div>
            <div className="ticket-label">Titular</div>
            <div className="ticket-value">
              {form.holderName || "NOMBRE COMPLETO"}
            </div>
          </div>
          <div>
            <div className="ticket-label">Exp</div>
            <div className="ticket-value">
              {(form.expMonth || "MM") + "/" + (form.expYear || "AA")}
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 10 }}
      >
        <div className="form-grid">
          <div className="form-field" style={{ gridColumn: "1 / -1" }}>
            <label className="form-label">Número de tarjeta</label>
            <input
              className="form-input"
              inputMode="numeric"
              maxLength={23}
              value={form.cardNumber}
              onChange={(e) =>
                handleChange(
                  "cardNumber",
                  e.target.value
                    .replace(/[^\d]/g, "")
                    .replace(/(\d{4})/g, "$1 ")
                    .trim()
                )
              }
              onBlur={() => handleBlur("cardNumber")}
              placeholder="XXXX XXXX XXXX XXXX"
            />
            {touched.cardNumber && errors.cardNumber && (
              <div className="field-error">{errors.cardNumber}</div>
            )}
          </div>

          <div className="form-field" style={{ gridColumn: "1 / -1" }}>
            <label className="form-label">Titular de la tarjeta</label>
            <input
              className="form-input"
              value={form.holderName}
              onChange={(e) =>
                handleChange("holderName", e.target.value.toUpperCase())
              }
              onBlur={() => handleBlur("holderName")}
              placeholder="NOMBRE APELLIDOS"
            />
            {touched.holderName && errors.holderName && (
              <div className="field-error">{errors.holderName}</div>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Mes (MM)</label>
            <input
              className="form-input"
              maxLength={2}
              inputMode="numeric"
              value={form.expMonth}
              onChange={(e) =>
                handleChange("expMonth", e.target.value.replace(/[^\d]/g, ""))
              }
              onBlur={() => handleBlur("expMonth")}
              placeholder="MM"
            />
            {touched.expMonth && errors.expMonth && (
              <div className="field-error">{errors.expMonth}</div>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Año (AA)</label>
            <input
              className="form-input"
              maxLength={2}
              inputMode="numeric"
              value={form.expYear}
              onChange={(e) =>
                handleChange("expYear", e.target.value.replace(/[^\d]/g, ""))
              }
              onBlur={() => handleBlur("expYear")}
              placeholder="AA"
            />
            {touched.expYear && errors.expYear && (
              <div className="field-error">{errors.expYear}</div>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">CVV</label>
            <input
              className="form-input"
              maxLength={4}
              inputMode="numeric"
              value={form.cvv}
              onChange={(e) =>
                handleChange("cvv", e.target.value.replace(/[^\d]/g, ""))
              }
              onBlur={() => handleBlur("cvv")}
              placeholder="3–4 dígitos"
            />
            {touched.cvv && errors.cvv && (
              <div className="field-error">{errors.cvv}</div>
            )}
          </div>
        </div>

        <div
          style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}
        >
          <button type="button" className="btn btn-outline" onClick={onBack}>
            Volver
          </button>
          <button type="submit" className="btn btn-primary">
            Pagar ahora
          </button>
        </div>
      </form>
    </div>
  );
}

export default Pay;
