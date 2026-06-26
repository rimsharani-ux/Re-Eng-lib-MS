import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Book } from './models/Book';
import { Member } from './models/Member';
import { BorrowRecord } from './models/BorrowRecord';
import connectDB from './config/db';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await Book.deleteMany();
    await Member.deleteMany();
    await BorrowRecord.deleteMany();

    const books = [];
    for (let i = 1; i <= 10; i++) {
      books.push({
        bookId: i,
        title: `Professional Programming Vol ${i}`,
        author: `Author ${String.fromCharCode(64 + i)}`,
        isbn: `978-3-16-148410-${i}`,
        genre: i % 2 === 0 ? 'Technology' : 'Science',
        year: 2020 + (i % 5),
        totalCopies: 5,
        availableCopies: 5
      });
    }
    await Book.insertMany(books);

    const members = [];
    for (let i = 1; i <= 10; i++) {
      members.push({
        memberId: i,
        name: `Library Member ${i}`,
        email: `member${i}@example.com`,
        phone: `555-010${i}`,
        address: `${i * 10} Main St`,
        joinDate: new Date(2023, i % 12, 1).toISOString().split('T')[0],
        isActive: true
      });
    }
    await Member.insertMany(members);

    const records = [];
    for (let i = 1; i <= 10; i++) {
      const today = new Date();
      // Generate some past dates for fines
      const pastDate = new Date();
      pastDate.setDate(today.getDate() - (10 + i * 2)); 
      
      const dueDate = new Date(pastDate);
      dueDate.setDate(dueDate.getDate() + 14);

      let fine = 0;
      if (today > dueDate) {
        const diffDays = Math.ceil(Math.abs(today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)); 
        fine = diffDays * 1.0; 
      }

      records.push({
        recordId: i,
        bookId: i,
        memberId: i,
        borrowDate: pastDate.toISOString().split('T')[0],
        dueDate: dueDate.toISOString().split('T')[0],
        returnDate: 'N/A',
        fine: fine,
        isReturned: false
      });

      // update book copies
      await Book.findOneAndUpdate({ bookId: i }, { $inc: { availableCopies: -1 } });
    }
    await BorrowRecord.insertMany(records);

    console.log('Data Imported Successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

seedData();
