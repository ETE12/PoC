import { pool } from '../db.js';

const BASE_MXN = 500;      
const PER_KM_MXN = 2.5;    

export async function getAirportGeo(airportId) {
  const [r] = await pool.query(
    `SELECT ag.latitude AS lat, ag.longitude AS lon
     FROM airport_geo ag
     WHERE ag.airport_id = ?`,
    [airportId]
  );
  return r[0] || null;
}

function toRad(v){ return (v*Math.PI)/180; }
function haversineKm(a, b) {
  const R = 6371; // km
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export async function quoteInMXN({ fromAirportId, toAirportId, passengers }) {
  const from = await getAirportGeo(fromAirportId);
  const to = await getAirportGeo(toAirportId);
  if (!from || !to) throw new Error('Faltan coordenadas para calcular precio');
  const km = haversineKm(from, to);
  const perTicket = BASE_MXN + PER_KM_MXN * km;
  const total = perTicket * Math.max(1, Number(passengers || 1));
  const cents = Math.round(total * 100);
  return { km: Math.round(km), amountCentsMXN: cents };
}
