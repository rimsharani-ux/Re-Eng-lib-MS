import { Request, Response } from 'express';
import { Book } from '../models/Book';

export const getBooks = async (req: Request, res: Response) => {
  try {
    const books = await Book.find({});
    res.json(books);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createBook = async (req: Request, res: Response) => {
  try {
    // Basic auto-increment legacy ID logic
    const lastBook = await Book.findOne().sort({ bookId: -1 });
    const nextId = lastBook ? lastBook.bookId + 1 : 1;

    const newBook = new Book({
      ...req.body,
      bookId: nextId,
      availableCopies: req.body.totalCopies
    });

    const createdBook = await newBook.save();
    res.status(201).json(createdBook);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateBook = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const book = await Book.findById(id);

    if (book) {
      Object.assign(book, req.body);
      const updatedBook = await book.save();
      res.json(updatedBook);
    } else {
      res.status(404).json({ message: 'Book not found' });
    }
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteBook = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const book = await Book.findById(id);

    if (book) {
      await book.deleteOne();
      res.json({ message: 'Book removed' });
    } else {
      res.status(404).json({ message: 'Book not found' });
    }
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
