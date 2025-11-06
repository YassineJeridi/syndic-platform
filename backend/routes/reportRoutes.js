import express from 'express';
import {
    getDashboardStats,
    getPaymentReport,
    getBuildingReport
} from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/payments', getPaymentReport);
router.get('/buildings', getBuildingReport);

export default router;
