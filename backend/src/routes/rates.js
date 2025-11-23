import { Router } from 'express';
import { RATES } from '../services/rates.js';

const router = Router();
router.get('/', (req, res) => res.json(RATES));
export default router;
