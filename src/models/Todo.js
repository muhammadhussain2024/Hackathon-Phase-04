const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'userId is required'],
    },
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      minlength: 1,
      maxlength: 200,
      trim: true,
    },
    description: {
      type: String,
      maxlength: 2000,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed'],
      default: 'pending',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance optimization
todoSchema.index({ userId: 1, isDeleted: 1 });
todoSchema.index({ userId: 1, status: 1 });
todoSchema.index({ userId: 1, priority: 1 });
todoSchema.index({ userId: 1, createdAt: -1 });
todoSchema.index({ dueDate: 1 });
todoSchema.index({ tags: 1 });
todoSchema.index({ isDeleted: 1 });

// Hide soft-deleted todos by default
todoSchema.query.active = function () {
  return this.where({ isDeleted: false });
};

// Virtual for days until due
todoSchema.virtual('daysUntilDue').get(function () {
  if (!this.dueDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(this.dueDate);
  dueDate.setHours(0, 0, 0, 0);
  const timeDiff = dueDate - today;
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
});

const Todo = mongoose.model('Todo', todoSchema);

module.exports = Todo;
