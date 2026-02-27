const asyncHandler = require('express-async-handler');
const StudySession = require('../models/StudySession');

// @desc    Start study session
// @route   POST /api/session/start
// @access  Private
const startSession = asyncHandler(async (req, res) => {
  const session = await StudySession.create({
    userId: req.user.id,
    startTime: new Date(),
  });

  res.status(201).json(session);
});

// @desc    Stop study session
// @route   POST /api/session/stop
// @access  Private
const stopSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.body;

  if (!sessionId) {
    res.status(400);
    throw new Error('Session ID required');
  }

  const session = await StudySession.findById(sessionId);

  if (!session) {
    res.status(404);
    throw new Error('Session not found');
  }

  // Ensure user owns session
  if (session.userId.toString() !== req.user.id) {
    res.status(401);
    throw new Error('User not authorized');
  }

  const endTime = new Date();
  const startTime = new Date(session.startTime);
  const duration = (endTime - startTime) / 1000; // duration in seconds

  session.endTime = endTime;
  session.duration = duration;

  await session.save();

  res.status(200).json(session);
});

// @desc    Get session history
// @route   GET /api/session/history
// @access  Private
const getSessionHistory = asyncHandler(async (req, res) => {
  const sessions = await StudySession.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.status(200).json(sessions);
});

module.exports = {
  startSession,
  stopSession,
  getSessionHistory,
};