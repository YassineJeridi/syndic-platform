import express from 'express';
import {
    getCharges,
    getCharge,
    createCharge,
    updateCharge,
    deleteCharge
} from '../controllers/chargeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getCharges)
    .post(createCharge);

router.route('/:id')
    .get(getCharge)
    .put(updateCharge)
    .delete(deleteCharge);

export default router;
