import { useState } from "react";
import { searchFlights } from "../api.js";
import SelectAirport from "../components/SelectAirport.jsx";
import SelectAirline from "../components/SelectAirline.jsx";
import {
  validateRequiredNumber,
  validateRequiredText,
} from "../utils/validate.js";

function CreateOrder({ onNext, onError, setLoading }) {
  const [form, setForm] = useState({
    origin: null,
    destination: null,
    date: "",
    passengers: 1,
    airlineId: null,
  });

  const [touched, setTouched] = useState({});
  const [flights, setFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);

  const errors = {};

  if (!form.origin) {
    errors.origin = "Selecciona un aeropuerto de salida.";
  }
  if (!form.destination) {
    errors.destination = "Selecciona un aeropuerto de llegada.";
  }
  if (form.origin && form.destination && form.origin === form.destination) {
    errors.destination = "El origen y destino no pueden ser iguales.";
  }
  if (!form.date) {
    errors.date = "Indica la fecha de vuelo.";
  }
  if (!validateRequiredNumber(form.passengers) || form.passengers < 1) {
    errors.passengers = "Debe haber al menos un pasajero.";
  }

  const hasErrors = Object.keys(errors).length > 0;

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (hasErrors) {
      setTouched({
        origin: true,
        destination: true,
        date: true,
        passengers: true,
      });
      return;
    }
    try {
      setLoading(true);
      const data = await searchFlights(form);
      setFlights(data || []);
      setSelectedFlight(data && data[0] ? data[0] : null);

      if (!data || data.length === 0) {
        onError("No se encontraron vuelos para los criterios seleccionados.");
      }
    } catch (err) {
      console.error(err);
      onError("No fue posible buscar vuelos. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (!selectedFlight) {
      onError("Selecciona un vuelo para continuar.");
      return;
    }
    const draft = {
      ...form,
      flightId: selectedFlight.id,
      flightCode: selectedFlight.code,
      originCode: selectedFlight.originCode,
      destinationCode: selectedFlight.destinationCode,
      originName: selectedFlight.originName,
      destinationName: selectedFlight.destinationName,
      totalAmount: selectedFlight.price,
      status: "DRAFT",
    };
    onNext(draft);
  };

  return (
    <div className="form-card">
      <div className="form-card-header">
        <div>
          <div className="form-card-title">Busca tu vuelo</div>
          <div className="form-card-sub">
            Define origen, destino y fecha. Te mostraremos las mejores opciones.
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSearch}
        style={{ display: "flex", flexDirection: "column", gap: 10 }}
      >
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label">Origen</label>
            <SelectAirport
              value={form.origin}
              onChange={(value) => handleChange("origin", value)}
              onBlur={() => handleBlur("origin")}
              className="form-select"
            />
            {touched.origin && errors.origin && (
              <div className="field-error">{errors.origin}</div>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Destino</label>
            <SelectAirport
              value={form.destination}
              onChange={(value) => handleChange("destination", value)}
              onBlur={() => handleBlur("destination")}
              className="form-select"
            />
            {touched.destination && errors.destination && (
              <div className="field-error">{errors.destination}</div>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Fecha de salida</label>
            <input
              type="date"
              className="form-input"
              value={form.date}
              onChange={(e) => handleChange("date", e.target.value)}
              onBlur={() => handleBlur("date")}
            />
            {touched.date && errors.date && (
              <div className="field-error">{errors.date}</div>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Pasajeros</label>
            <input
              type="number"
              min={1}
              className="form-input"
              value={form.passengers}
              onChange={(e) =>
                handleChange("passengers", Number(e.target.value))
              }
              onBlur={() => handleBlur("passengers")}
            />
            {touched.passengers && errors.passengers && (
              <div className="field-error">{errors.passengers}</div>
            )}
          </div>

          <div className="form-field">
            <label className="form-label">Aerolínea</label>
            <SelectAirline
              value={form.airlineId}
              onChange={(value) => handleChange("airlineId", value)}
              className="form-select"
            />
            {form.airlineId && (
              <div className="field-success">
                Excelente, aerolínea seleccionada.
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 8,
          }}
        >
          <button type="submit" className="btn btn-outline">
            Buscar vuelos
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!selectedFlight}
            onClick={handleContinue}
          >
            Continuar
          </button>
        </div>
      </form>

      {flights.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div className="form-card-sub" style={{ marginBottom: 6 }}>
            Resultados encontrados
          </div>
          <div
            style={{
              maxHeight: 160,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {flights.map((f) => {
              const isSelected = selectedFlight?.id === f.id;
              return (
                <button
                  type="button"
                  key={f.id}
                  className="btn"
                  style={{
                    justifyContent: "space-between",
                    backgroundColor: isSelected
                      ? "rgba(117,86,255,0.25)"
                      : "transparent",
                    border: "1px solid var(--color-border)",
                  }}
                  onClick={() => setSelectedFlight(f)}
                >
                  <span style={{ fontSize: "0.8rem" }}>
                    {f.originCode} → {f.destinationCode} · {f.departureTime}
                  </span>
                  <span style={{ fontSize: "0.8rem" }}>${f.price} USD</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default CreateOrder;
