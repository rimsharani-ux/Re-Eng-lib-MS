import { Request, Response } from 'express';
import { Member } from '../models/Member';

export const getMembers = async (req: Request, res: Response) => {
  try {
    const members = await Member.find({});
    res.json(members);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createMember = async (req: Request, res: Response) => {
  try {
    const lastMember = await Member.findOne().sort({ memberId: -1 });
    const nextId = lastMember ? lastMember.memberId + 1 : 1;

    const newMember = new Member({
      ...req.body,
      memberId: nextId,
      joinDate: new Date().toISOString().split('T')[0],
      isActive: true
    });

    const createdMember = await newMember.save();
    res.status(201).json(createdMember);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateMember = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const member = await Member.findById(id);

    if (member) {
      Object.assign(member, req.body);
      const updatedMember = await member.save();
      res.json(updatedMember);
    } else {
      res.status(404).json({ message: 'Member not found' });
    }
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteMember = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const member = await Member.findById(id);

    if (member) {
      await member.deleteOne();
      res.json({ message: 'Member removed' });
    } else {
      res.status(404).json({ message: 'Member not found' });
    }
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
