import { useEffect, useState } from "react";
import { getAirports } from "../api";

export default function SelectAirport({
  value,
  onChange,
  label,
  className = "",
  onBlur,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getAirports()
      .then((data) => {
        if (!cancelled) {
          setItems(data || []);
          setLoadError(null);
        }
      })
      .catch((err) => {
        console.error("Error cargando aeropuertos:", err);
        if (!cancelled) setLoadError("No se pudieron cargar los aeropuertos.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="form-field">
      {label && <label className="form-label">{label}</label>}

      <select
        className={`form-select ${className}`}
        value={value ?? ""}
        onChange={(e) =>
          onChange(e.target.value ? Number(e.target.value) : null)
        }
        onBlur={onBlur}
      >
        <option value="">
          {loading ? "Cargando aeropuertos..." : "-- Selecciona aeropuerto --"}
        </option>
        {!loading &&
          items.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} {a.iata ? `(${a.iata})` : ""} - {a.city}, {a.country}
            </option>
          ))}
      </select>

      {loadError && <div className="field-error">{loadError}</div>}
    </div>
  );
}
