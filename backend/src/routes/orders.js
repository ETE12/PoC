import { Router } from 'express';
import { pool } from '../db.js';

import { procesarPagoVisa } from '../services/visaClient.js'; 
import { generateReceiptPdf } from '../pdf/receipt.js';
import { quoteInMXN } from '../services/pricing.js';
import { convertFromMXN } from '../services/rates.js';
import { Validators as V } from '../utils/validate.js';
import dayjs from 'dayjs';

const router = Router();
const ALLOWED_CURRENCIES = new Set(['MXN','USD','EUR']);

router.post('/', async (req, res) => {
  const {
    firstName, middleName, lastNameP, lastNameM,
    customerEmail,
    airlineId, fromAirportId, toAirportId,
    travelDate, passengers = 1,
    currency = 'MXN'
  } = req.body || {};

  if (!V.NAME_RE.test(firstName || '')) return res.status(400).json({ message: 'Nombre inválido' });
  if (!V.NAME_RE.test(lastNameP || '')) return res.status(400).json({ message: 'Apellido paterno inválido' });
  if (middleName && !V.NAME_RE.test(middleName)) return res.status(400).json({ message: 'Segundo nombre inválido' });
  if (lastNameM && !V.NAME_RE.test(lastNameM)) return res.status(400).json({ message: 'Apellido materno inválido' });

  if (!V.EMAIL_RE.test(customerEmail || '')) return res.status(400).json({ message: 'Correo inválido' });

  if (!fromAirportId || !toAirportId) return res.status(400).json({ message: 'Selecciona aeropuertos de origen y destino' });
  if (Number(passengers) < 1 || Number(passengers) > 9) return res.status(400).json({ message: 'Pasajeros debe estar entre 1 y 9' });

  if (!ALLOWED_CURRENCIES.has(currency)) return res.status(400).json({ message: 'Moneda no soportada' });

  if (!travelDate || !dayjs(travelDate).isValid() || !dayjs(travelDate).isAfter(dayjs().subtract(1,'day'),'day'))
    return res.status(400).json({ message: 'Fecha de viaje inválida (debe ser futura)' });

  const parts = [firstName, middleName, lastNameP, lastNameM].filter(Boolean);
  const customerName = parts.join(' ');

  const q = await quoteInMXN({ fromAirportId, toAirportId, passengers });
  const amountCents = convertFromMXN(q.amountCentsMXN, currency);

  const [result] = await pool.query(
    `INSERT INTO orders (customer_name, customer_email, airline_id, from_airport_id, to_airport_id, travel_date, passengers, amount_cents, currency)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [customerName, customerEmail, airlineId || null, fromAirportId, toAirportId, travelDate, passengers, amountCents, currency]
  );
  const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [result.insertId]);
  res.status(201).json({ ...rows[0], km: q.km });
});

router.post('/:id/pay', async (req, res) => {
  const orderId = req.params.id;
  const [r] = await pool.query('SELECT * FROM orders WHERE id = ?', [orderId]);
  const order = r[0];
  if (!order) return res.status(404).json({ message: 'Orden no encontrada' });

  const card = req.body?.card || {};
  const digits = String(card.number || '').replace(/\D/g, '');

  if (!V.isVisa(digits)) return res.status(400).json({ message: 'Tarjeta Visa inválida' });
  if (!V.validMonth(card.expMonth)) return res.status(400).json({ message: 'Mes inválido' });
  if (!V.validYearYY(card.expYear)) return res.status(400).json({ message: 'Año inválido (formato YY)' });
  if (!V.validCVV(card.cvv)) return res.status(400).json({ message: 'CVV inválido' });

  const expYear4 = V.toFourDigitYear(card.expYear);
  const expDate = dayjs(`${expYear4}-${card.expMonth}-01`).endOf('month');
  if (!expDate.isValid() || expDate.isBefore(dayjs(), 'day'))
    return res.status(400).json({ message: 'Tarjeta expirada' });

  try {
    const resultadoVisa = await procesarPagoVisa({
      monto: (order.amount_cents / 100).toFixed(2),
      currency: order.currency,
      tarjeta: digits, 
      referencia: `ORD-${order.id}`
    });

    await pool.query('UPDATE orders SET status = ?, payment_id = ? WHERE id = ?', 
        ['PAID', resultadoVisa.transactionId, order.id]
    );

    const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [order.id]);
    
    res.json({ 
        success: true, 
        message: 'Pago aprobado por Visa',
        order: rows[0], 
        payment: resultadoVisa 
    });

  } catch (e) {
    console.error("Error en ruta de pago:", e.message);
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', ['FAILED', order.id]);
    
    res.status(502).json({ 
        success: false,
        message: 'El banco rechazó la transacción', 
        detail: e?.message 
    });
  }
});

router.get('/:id/pdf', async (req, res) => {
  const orderId = req.params.id;
  const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [orderId]);
  const order = rows[0];

  if (!order) {
    return res.status(404).json({ message: 'Orden no encontrada' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `inline; filename=recibo_${orderId}.pdf`
  );

  await generateReceiptPdf(res, {
    order,
    payment: {
      id: order.payment_id || 'PENDIENTE',
    },
  });
});


export default router;