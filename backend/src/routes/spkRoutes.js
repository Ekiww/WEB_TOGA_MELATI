import { Router } from 'express';
import { getKeluhan, getPreferensi, hitungRekomendasi } from '../controllers/spkController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();
router.get('/spk/keluhan', getKeluhan);
router.get('/spk/preferensi', getPreferensi);
router.post('/spk/rekomendasi', optionalAuth, hitungRekomendasi);
export default router;
