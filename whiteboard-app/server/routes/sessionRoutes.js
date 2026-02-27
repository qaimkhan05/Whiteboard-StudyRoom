const express = require('express');
const router = express.Router();
const {
  startSession,
  stopSession,
  getSessionHistory,
} = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');

router.post('/start', protect, startSession);
router.post('/stop', protect, stopSession);
router.get('/history', protect, getSessionHistory);

module.exports = router;