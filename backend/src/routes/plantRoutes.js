import { Router } from 'express';
import { createReview, getPlant, listCategories, listPlants } from '../controllers/plantController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();
router.get('/kategori', listCategories);
router.get('/tanaman', optionalAuth, listPlants);
router.get('/tanaman/:id', getPlant);
router.post('/tanaman/:id/ulasan', requireAuth, createReview);
export default router;
