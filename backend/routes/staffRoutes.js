import express from 'express';
import {
    getStaff,
    getStaffMember,
    createStaffMember,
    updateStaffMember,
    deleteStaffMember
} from '../controllers/staffController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getStaff)
    .post(createStaffMember);

router.route('/:id')
    .get(getStaffMember)
    .put(updateStaffMember)
    .delete(deleteStaffMember);

export default router;
