import { useState } from "react";
import { confirmPurchase } from "../api.js";
import { validateRequiredText } from "../utils/validate.js";

function Purchase({ draft, onBack, onNext, onError, setLoading }) {
  const [form, setForm] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    lastName2: "",
    email: "",
  });

  const [touched, setTouched] = useState({});

  if (!draft) {
    return (
      <div className="form-card">
        <div className="alert alert-error">
          <span>⚠️</span>
          <div>No se encontró la reserva previa. Vuelve al inicio.</div>
        </div>
        <button type="button" className="btn btn-outline" onClick={onBack}>
          Volver
        </button>
      </div>
    );
  }

  const errors = {};
  if (!validateRequiredText(form.firstName)) {
    errors.firstName = "Nombre obligatorio.";
  }
  if (!validateRequiredText(form.lastName)) {
    errors.lastName = "Apellido paterno obligatorio.";
  }
  if (!validateRequiredText(form.lastName2)) {
    errors.lastName2 = "Apellido materno obligatorio.";
  }
  if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = "Correo electrónico inválido.";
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
        firstName: true,
        lastName: true,
        lastName2: true,
        email: true,
      });
      return;
    }

    try {
      setLoading(true);

      const passengerName = `${form.firstName} ${form.middleName || ""} ${
        form.lastName
      } ${form.lastName2}`.replace(/\s+/g, " ");

      const payload = {
        firstName: form.firstName,
        middleName: form.middleName || null,
        lastNameP: form.lastName,
        lastNameM: form.lastName2,
        customerEmail: form.email,
        airlineId: draft.airlineId || null,
        fromAirportId: draft.origin,
        toAirportId: draft.destination,
        travelDate: draft.date,
        passengers: draft.passengers,
        currency: "MXN",
      };

      const order = await confirmPurchase(payload);

      onNext({
        ...draft,
        ...order, 
        passengerName,
        email: form.email,
        status: "READY_TO_PAY",
      });
    } catch (err) {
      console.error(err);
      onError("No fue posible confirmar los datos del pasajero.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card">
      <div className="form-card-header">
        <div>
          <div className="form-card-title">Datos del pasajero</div>
          <div className="form-card-sub">
            Estos datos deben coincidir con un documento oficial.
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 10 }}
      >
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label">Nombre *</label>
            <input
              className="form-input"
              value={form.firstName}
              onChange={(e) => handleChange("firstName", e.target.value)}
              onBlur={() => handleBlur("firstName")}
              placeholder="Ej. Emiliano"
            />
            {touched.firstName && errors.firstName && (
              <div className="field-error">{errors.firstName}</div>
            )}
          </div>
          <div className="form-field">
            <label className="form-label">Segundo nombre (opcional)</label>
            <input
              className="form-input"
              value={form.middleName}
              onChange={(e) => handleChange("middleName", e.target.value)}
              placeholder="Ej. Torales"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Apellido paterno *</label>
            <input
              className="form-input"
              value={form.lastName}
              onChange={(e) => handleChange("lastName", e.target.value)}
              onBlur={() => handleBlur("lastName")}
            />
            {touched.lastName && errors.lastName && (
              <div className="field-error">{errors.lastName}</div>
            )}
          </div>
          <div className="form-field">
            <label className="form-label">Apellido materno *</label>
            <input
              className="form-input"
              value={form.lastName2}
              onChange={(e) => handleChange("lastName2", e.target.value)}
              onBlur={() => handleBlur("lastName2")}
            />
            {touched.lastName2 && errors.lastName2 && (
              <div className="field-error">{errors.lastName2}</div>
            )}
          </div>
          <div className="form-field" style={{ gridColumn: "1 / -1" }}>
            <label className="form-label">Correo para recibir el boleto *</label>
            <input
              type="email"
              className="form-input"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              placeholder="tucorreo@ejemplo.com"
            />
            {touched.email && errors.email && (
              <div className="field-error">{errors.email}</div>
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
            Continuar a pago
          </button>
        </div>
      </form>
    </div>
  );
}

export default Purchase;
