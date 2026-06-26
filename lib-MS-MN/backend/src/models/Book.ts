import mongoose, { Document, Schema } from 'mongoose';

export interface IBook extends Document {
  bookId: number; // numeric id for backward compatibility matching
  title: string;
  author: string;
  isbn: string;
  genre: string;
  year: number;
  totalCopies: number;
  availableCopies: number;
}

const bookSchema = new Schema<IBook>(
  {
    bookId: { type: Number, required: true, unique: true },
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String, required: true },
    genre: { type: String, required: true },
    year: { type: Number, required: true },
    totalCopies: { type: Number, required: true, min: 0 },
    availableCopies: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export const Book = mongoose.model<IBook>('Book', bookSchema);
