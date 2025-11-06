import express from 'express';
import {
    getApartments,
    getApartment,
    createApartment,
    updateApartment,
    deleteApartment
} from '../controllers/apartmentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getApartments)
    .post(createApartment);

router.route('/:id')
    .get(getApartment)
    .put(updateApartment)
    .delete(deleteApartment);

export default router;
