import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './db.js';
import fs from 'fs';
import path from 'path';

import airlinesRouter from './routes/airlines.js';
import airportsRouter from './routes/airports.js';
import ordersRouter from './routes/orders.js';
import pricingRouter from './routes/pricing.js';
import ratesRouter from './routes/rates.js';

dotenv.config();

const app = express();

app.use(cors({ origin: (o, cb) => cb(null, true) }));

app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch {
    res.status(500).json({ ok: false });
  }
});

app.use('/api/airlines', airlinesRouter);
app.use('/api/airports', airportsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/pricing', pricingRouter);
app.use('/api/rates', ratesRouter);

async function migrate() {
  const sql = fs.readFileSync(path.resolve('sql/001_init.sql'), 'utf8');
  const statements = sql.split(';').map(s => s.trim()).filter(Boolean);
  for (const stmt of statements) await pool.query(stmt);

  const dbName = process.env.DB_NAME;
  const [rows] = await pool.query(
    `SELECT COUNT(1) AS c
     FROM information_schema.statistics
     WHERE table_schema = ? AND table_name = 'orders' AND index_name = 'idx_orders_date'`,
    [dbName]
  );
  if (!rows[0].c) {
    try { await pool.query('CREATE INDEX idx_orders_date ON orders(travel_date)'); }
    catch (e) { if (e?.code !== 'ER_DUP_KEYNAME') throw e; }
  }
  console.log('Migración ejecutada');
}

const arg = process.argv[2];
if (arg === 'migrate') {
  migrate().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
} else {
  const PORT = Number(process.env.PORT || 4000);
  app.listen(PORT, () => console.log('Backend listening on :' + PORT));
}
