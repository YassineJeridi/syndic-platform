import express from 'express';
import {
    getGuardians,
    getGuardian,
    createGuardian,
    updateGuardian,
    deleteGuardian
} from '../controllers/guardianController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getGuardians)
    .post(createGuardian);

router.route('/:id')
    .get(getGuardian)
    .put(updateGuardian)
    .delete(deleteGuardian);

export default router;
