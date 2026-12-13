import mongoose from 'mongoose';
import { BUG_SEVERITIES, BUG_STATUSES } from '../utils/constants.js';

const { ObjectId } = mongoose.Schema.Types;

const bugSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    project: { type: ObjectId, ref: 'Project', required: true },
    reportedBy: { type: ObjectId, ref: 'User', required: true },
    assignedTo: { type: ObjectId, ref: 'User', default: null },
    severity: { type: String, enum: BUG_SEVERITIES, default: 'medium' },
    status: { type: String, enum: BUG_STATUSES, default: 'open' },
  },
  { timestamps: true },
);

bugSchema.index({ project: 1, status: 1 });

export const Bug = mongoose.model('Bug', bugSchema);
