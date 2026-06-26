import express from 'express';
import { getBorrowRecords, issueBook, returnBook } from '../controllers/borrowController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/').get(protect, getBorrowRecords);
router.route('/issue').post(protect, issueBook);
router.route('/return').post(protect, returnBook);

export default router;
