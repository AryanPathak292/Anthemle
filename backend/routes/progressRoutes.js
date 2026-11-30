const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    saveProgress,
    getTodayProgress,
    getUserStats,
    getLeaderboard
} = require('../controllers/progressController');

// Public leaderboard: no login required
router.get('/leaderboard', getLeaderboard);

// Protected player routes
router.post('/', protect, saveProgress);
router.get('/today', protect, getTodayProgress);
router.get('/stats', protect, getUserStats);

module.exports = router;