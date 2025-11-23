import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
  const [rows] = await pool.query('SELECT airline_id AS id, airlinename AS name FROM airline ORDER BY name LIMIT 200');
  res.json(rows);
});

export default router;
