import express from 'express';
import {
    getBuildings,
    getBuilding,
    createBuilding,
    updateBuilding,
    deleteBuilding
} from '../controllers/buildingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getBuildings)
    .post(createBuilding);

router.route('/:id')
    .get(getBuilding)
    .put(updateBuilding)
    .delete(deleteBuilding);

export default router;
