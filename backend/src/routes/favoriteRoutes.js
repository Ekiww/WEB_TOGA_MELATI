import { Router } from 'express';
import { listFavorites, removeFavorite, saveFavorite } from '../controllers/favoriteController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/', listFavorites);
router.post('/', saveFavorite);
router.delete('/:tanamanId', removeFavorite);
export default router;
