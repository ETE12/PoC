import { Router } from 'express';
import { quoteInMXN } from '../services/pricing.js';
import { convertFromMXN, RATES } from '../services/rates.js';

const router = Router();

router.post('/quote', async (req, res) => {
  try {
    const { fromAirportId, toAirportId, passengers = 1, currency = 'MXN' } = req.body || {};
    if (!fromAirportId || !toAirportId) return res.status(400).json({ message: 'fromAirportId y toAirportId son requeridos.' });
    const q = await quoteInMXN({ fromAirportId, toAirportId, passengers });
    const amountCents = convertFromMXN(q.amountCentsMXN, currency);
    res.json({
      km: q.km,
      currency,
      amountCents,
      base: { currency: 'MXN', amountCents: q.amountCentsMXN },
      rates: RATES
    });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

export default router;
