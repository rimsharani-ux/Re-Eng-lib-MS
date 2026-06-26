import express from 'express';
import { getMembers, createMember, updateMember, deleteMember } from '../controllers/memberController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/').get(protect, getMembers).post(protect, createMember);
router.route('/:id').put(protect, updateMember).delete(protect, deleteMember);

export default router;
