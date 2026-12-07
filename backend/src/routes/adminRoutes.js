import { Router } from 'express';
import {
  createPlant, deletePlant, deleteReview, getSummary, listReviews, listSearches, updatePlant,
} from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { createSpkData, deleteSpkData, getSpkOptions, listSpkData, updateSpkData } from '../controllers/spkAdminController.js';

const router = Router();
router.use(requireAuth, requireAdmin);
router.get('/ringkasan', getSummary);
router.post('/tanaman', createPlant);
router.put('/tanaman/:id', updatePlant);
router.delete('/tanaman/:id', deletePlant);
router.get('/ulasan', listReviews);
router.delete('/ulasan/:id', deleteReview);
router.get('/pencarian', listSearches);
router.get('/spk-options', getSpkOptions);
const withResource = (resource, handler) => (req, res, next) => {
  req.params = { ...req.params, resource };
  return handler(req, res, next);
};

for (const resource of ['keluhan', 'kriteria', 'nilai-alternatif', 'preferensi']) {
  router.get(`/${resource}`, withResource(resource, listSpkData));
  router.post(`/${resource}`, withResource(resource, createSpkData));
  router.put(`/${resource}/:id`, withResource(resource, updateSpkData));
  router.delete(`/${resource}/:id`, withResource(resource, deleteSpkData));
}
export default router;
