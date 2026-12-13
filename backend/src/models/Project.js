import mongoose from 'mongoose';
import { PROJECT_STATUSES } from '../utils/constants.js';

const { ObjectId } = mongoose.Schema.Types;

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    owner: { type: ObjectId, ref: 'User', required: true, index: true },
    // Always includes the owner, so "can this user see it?" is a single check.
    members: [{ type: ObjectId, ref: 'User', index: true }],
    status: { type: String, enum: PROJECT_STATUSES, default: 'active' },
    deadline: { type: Date, default: null },
  },
  { timestamps: true },
);

export const Project = mongoose.model('Project', projectSchema);
