const mongoose = require('mongoose');
const { STATUSES, PRIORITIES } = require('../config/constants');

const attachmentSchema = new mongoose.Schema({
  originalName: { type: String, required: true },
  filename: { type: String, required: true },
  mimeType: String,
  size: Number,
});

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title must be 3-120 characters'],
      trim: true,
      minlength: [3, 'Title must be 3-120 characters'],
      maxlength: [120, 'Title must be 3-120 characters'],
    },
    description: { type: String, default: '' },
    status: { type: String, enum: STATUSES, default: 'To do' },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    dueDate: { type: Date },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    attachments: [attachmentSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
