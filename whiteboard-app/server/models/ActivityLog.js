const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String, // e.g., 'whiteboard_open', 'calc_start', 'session_start'
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  metadata: {
    type: Object, // Flexible for whiteboard state, calc value, etc.
  },
}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', activityLogSchema);