const asyncHandler = require('express-async-handler');
const ActivityLog = require('../models/ActivityLog');

// @desc    Create new log
// @route   POST /api/logs
// @access  Private
const createLog = asyncHandler(async (req, res) => {
  const { action, metadata } = req.body;

  if (!action) {
    res.status(400);
    throw new Error('Please add action type');
  }

  const log = await ActivityLog.create({
    userId: req.user.id,
    action,
    metadata,
  });

  res.status(201).json(log);
});

// @desc    Get logs
// @route   GET /api/logs
// @access  Private
const getLogs = asyncHandler(async (req, res) => {
  const logs = await ActivityLog.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.status(200).json(logs);
});

module.exports = {
  createLog,
  getLogs,
};