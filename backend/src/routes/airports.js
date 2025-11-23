import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
 
  const qJoin = `
    SELECT 
      a.airport_id AS id,
      a.name,
      a.iata,
      a.icao,
      ag.city,
      ag.country,
      ag.latitude,
      ag.longitude
    FROM airport a
    LEFT JOIN airport_geo ag ON ag.airport_id = a.airport_id
    ORDER BY a.name
    LIMIT 300;
  `;

  const qSimple = `
    SELECT 
      airport_id AS id,
      name,
      iata,
      icao
    FROM airport
    ORDER BY name
    LIMIT 300;
  `;

  try {
    const [rows] = await pool.query(qJoin);
    return res.json(rows);
  } catch (e) {

    if (e?.code === 'ER_NO_SUCH_TABLE' || e?.code === 'ER_BAD_FIELD_ERROR') {
      const [rows] = await pool.query(qSimple);
      return res.json(rows);
    }
 
    return res.status(500).json({ message: 'Error consultando aeropuertos', detail: e.message });
  }
});

export default router;
