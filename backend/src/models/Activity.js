import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const activitySchema = new mongoose.Schema(
  {
    project: { type: ObjectId, ref: 'Project', required: true },
    user: { type: ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    description: { type: String, required: true },
    relatedEntity: { kind: String, id: ObjectId },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

activitySchema.index({ project: 1, createdAt: -1 });

export const Activity = mongoose.model('Activity', activitySchema);
