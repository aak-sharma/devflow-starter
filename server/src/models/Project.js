import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['owner', 'member'], default: 'member' },
  joinedAt: { type: Date, default: Date.now }
}, { _id: false });

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  key: { type: String, required: true, uppercase: true, trim: true, minlength: 2, maxlength: 8 },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: { type: [memberSchema], default: [] },
  color: { type: String, default: '#6959d8' }
}, { timestamps: true });

projectSchema.index({ 'members.user': 1, updatedAt: -1 });
projectSchema.index({ key: 1, owner: 1 }, { unique: true });
export default mongoose.model('Project', projectSchema);
