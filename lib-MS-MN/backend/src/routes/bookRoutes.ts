import express from 'express';
import { getBooks, createBook, updateBook, deleteBook } from '../controllers/bookController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/').get(protect, getBooks).post(protect, createBook);
router.route('/:id').put(protect, updateBook).delete(protect, deleteBook);

export default router;
