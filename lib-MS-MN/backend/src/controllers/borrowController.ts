import { Request, Response } from 'express';
import { BorrowRecord } from '../models/BorrowRecord';
import { Book } from '../models/Book';
import { Member } from '../models/Member';

export const getBorrowRecords = async (req: Request, res: Response) => {
  try {
    // Populate book and member data conceptually if needed, or just return records
    const records = await BorrowRecord.find({});
    res.json(records);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const issueBook = async (req: Request, res: Response) => {
  try {
    const { bookId, memberId } = req.body;

    const book = await Book.findOne({ bookId });
    const member = await Member.findOne({ memberId });

    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (!member) return res.status(404).json({ message: 'Member not found' });
    if (!member.isActive) return res.status(400).json({ message: 'Member is inactive' });
    if (book.availableCopies <= 0) return res.status(400).json({ message: 'No copies available' });

    // Enforce legacy logic: Member cannot borrow more than 3 books
    const activeBorrows = await BorrowRecord.countDocuments({ memberId, isReturned: false });
    if (activeBorrows >= 3) return res.status(400).json({ message: 'Member has already borrowed the maximum limit of 3 books' });

    const lastRecord = await BorrowRecord.findOne().sort({ recordId: -1 });
    const nextId = lastRecord ? lastRecord.recordId + 1 : 1;

    // Dates
    const today = new Date();
    const dueDate = new Date(today);
    dueDate.setDate(dueDate.getDate() + 14); // 14 days limit from legacy logic

    const record = new BorrowRecord({
      recordId: nextId,
      bookId,
      memberId,
      borrowDate: today.toISOString().split('T')[0],
      dueDate: dueDate.toISOString().split('T')[0],
      returnDate: 'N/A',
      fine: 0,
      isReturned: false
    });

    await record.save();

    book.availableCopies -= 1;
    await book.save();

    res.status(201).json(record);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const returnBook = async (req: Request, res: Response) => {
  try {
    const { recordId } = req.body;

    const record = await BorrowRecord.findOne({ recordId, isReturned: false });
    if (!record) return res.status(404).json({ message: 'Active borrow record not found' });

    const book = await Book.findOne({ bookId: record.bookId });
    if (book) {
      book.availableCopies += 1;
      await book.save();
    }

    const today = new Date();
    const dueDate = new Date(record.dueDate);
    
    // Fine calculation logic: $1.00 per day late
    let fine = 0;
    if (today > dueDate) {
      const diffTime = Math.abs(today.getTime() - dueDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      fine = diffDays * 1.0; 
    }

    record.isReturned = true;
    record.returnDate = today.toISOString().split('T')[0];
    record.fine = fine;

    await record.save();

    res.json({ message: 'Book returned successfully', record });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
