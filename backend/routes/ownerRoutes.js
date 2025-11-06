import express from 'express';
import {
    getOwners,
    getOwner,
    createOwner,
    updateOwner,
    deleteOwner
} from '../controllers/ownerController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getOwners)
    .post(createOwner);

router.route('/:id')
    .get(getOwner)
    .put(updateOwner)
    .delete(deleteOwner);

export default router;
