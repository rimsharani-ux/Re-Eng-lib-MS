import mongoose, { Document, Schema } from 'mongoose';

export interface IMember extends Document {
  memberId: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  joinDate: string;
  isActive: boolean;
}

const memberSchema = new Schema<IMember>(
  {
    memberId: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    joinDate: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Member = mongoose.model<IMember>('Member', memberSchema);
