import mongoose, { Document, Schema } from 'mongoose';

export interface IBorrowRecord extends Document {
  recordId: number;
  bookId: number;
  memberId: number;
  borrowDate: string;
  dueDate: string;
  returnDate: string; // "N/A" if not returned
  fine: number;
  isReturned: boolean;
}

const borrowRecordSchema = new Schema<IBorrowRecord>(
  {
    recordId: { type: Number, required: true, unique: true },
    bookId: { type: Number, required: true },
    memberId: { type: Number, required: true },
    borrowDate: { type: String, required: true },
    dueDate: { type: String, required: true },
    returnDate: { type: String, default: "N/A" },
    fine: { type: Number, default: 0 },
    isReturned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const BorrowRecord = mongoose.model<IBorrowRecord>('BorrowRecord', borrowRecordSchema);
