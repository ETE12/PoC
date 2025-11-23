import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:4000/api" });

export const getAirlines = () => api.get("/airlines").then((r) => r.data);
export const getAirports = () => api.get("/airports").then((r) => r.data);
export const getRates = () => api.get("/rates").then((r) => r.data);

export const quotePrice = (payload) =>
  api.post("/pricing/quote", payload).then((r) => r.data);

export const createOrder = (payload) =>
  api.post("/orders", payload).then((r) => r.data);

export const searchFlights = async (form) => {

  const airports = await getAirports();

  const origin = airports.find((a) => a.id === form.origin);
  const destination = airports.find((a) => a.id === form.destination);

  let basePrice = 199;
  try {
    const rates = await getRates();
    if (Array.isArray(rates) && rates[0]?.price) {
      basePrice = rates[0].price;
    }
  } catch (e) {
    console.warn("No se pudieron cargar las tarifas, usando precio base.", e);
  }

  const passengers = form.passengers || 1;

  return [
    {
      id: 1,
      code: `TA-${(origin?.iata || "ORG")}${(destination?.iata || "DST")}`,
      originCode: origin?.iata || origin?.name || "ORG",
      destinationCode: destination?.iata || destination?.name || "DST",
      originName:
        (origin?.city || "") +
          (origin?.country ? ` · ${origin.country}` : "") || "Origen seleccionado",
      destinationName:
        (destination?.city || "") +
          (destination?.country ? ` · ${destination.country}` : "") ||
        "Destino seleccionado",
      departureTime: "10:00",
      price: basePrice * passengers,
    },
  ];
};

export const payOrder = (id, card) =>
  api.post(`/orders/${id}/pay`, { card }).then((r) => r.data);

export const getPdfUrl = (id) =>
  `http://localhost:4000/api/orders/${id}/pdf`;

export const confirmPurchase = (payload) => createOrder(payload);


export default api;
