import { useEffect, useState } from "react";
import { getAirlines } from "../api";

export default function SelectAirline({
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
    getAirlines()
      .then((data) => {
        if (!cancelled) {
          setItems(data || []);
          setLoadError(null);
        }
      })
      .catch((err) => {
        console.error("Error cargando aerolíneas:", err);
        if (!cancelled) setLoadError("No se pudieron cargar las aerolíneas.");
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
          {loading ? "Cargando aerolíneas..." : "-- Selecciona aerolínea --"}
        </option>
        {!loading &&
          items.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
      </select>

      {loadError && <div className="field-error">{loadError}</div>}
    </div>
  );
}
