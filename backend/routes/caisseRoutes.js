import express from 'express';
import { getCaisse, updateCaisse } from '../controllers/caisseController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getCaisse);
router.put('/', protect, admin, updateCaisse);

export default router;
