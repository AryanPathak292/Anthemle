const mongoose = require('mongoose');
const GameProgress = require('../models/gameProgress');
const User = require('../models/user');

// Normalize dates such as 2026-11-29 or 2026-11-9.
const normalizeDate = (date) => {
    if (typeof date !== 'string') return null;

    const match = date.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!match) return null;

    const [, year, month, day] = match;
    const parsed = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    if (
        parsed.getFullYear() !== Number(year) ||
        parsed.getMonth() !== Number(month) - 1 ||
        parsed.getDate() !== Number(day)
    ) {
        return null;
    }

    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
};

// POST /api/progress
const saveProgress = async (req, res) => {
    try {
        const {
            date,
            currentAnthem,
            score,
            completed,
            streak,
            attempts,
            guesses,
            roundResults,
            status
        } = req.body;

        const normalizedDate = normalizeDate(date);

        if (!normalizedDate) {
            return res.status(400).json({
                success: false,
                message: 'A valid date is required (YYYY-M-D).'
            });
        }

        const progress = await GameProgress.findOneAndUpdate(
            {
                userId: req.userId,
                date: normalizedDate
            },
            {
                $set: {
                    currentAnthem,
                    score,
                    completed,
                    streak,
                    attempts,
                    guesses,
                    roundResults,
                    status
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Progress saved successfully',
            data: progress
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET /api/progress/today?date=YYYY-M-D
const getTodayProgress = async (req, res) => {
    try {
        const normalizedDate = normalizeDate(req.query.date);

        if (!normalizedDate) {
            return res.status(400).json({
                success: false,
                message: 'A valid date query parameter is required.'
            });
        }

        const progress = await GameProgress.findOne({
            userId: req.userId,
            date: normalizedDate
        });

        return res.status(200).json({
            success: true,
            data: progress
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET /api/progress/stats
const getUserStats = async (req, res) => {
    try {
        const stats = await GameProgress.aggregate([
            {
                $match: {
                    userId: new mongoose.Types.ObjectId(req.userId),
                    completed: true
                }
            },
            {
                $group: {
                    _id: null,
                    totalChallenges: { $sum: 1 },
                    totalScore: { $sum: '$score' },
                    bestStreak: { $max: '$streak' },
                    lastCompletedDate: { $max: '$date' }
                }
            }
        ]);

        const result = stats[0] || {
            totalChallenges: 0,
            totalScore: 0,
            bestStreak: 0,
            lastCompletedDate: null
        };

        result.averageScore = result.totalChallenges > 0
            ? Math.round(result.totalScore / result.totalChallenges)
            : 0;

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET /api/progress/leaderboard
// Public endpoint. Only completed challenges count.
const getLeaderboard = async (req, res) => {
    try {
        const rows = await GameProgress.aggregate([
            {
                $match: {
                    completed: true
                }
            },
            {
                $group: {
                    _id: '$userId',
                    totalScore: { $sum: '$score' },
                    totalChallenges: { $sum: 1 },
                    bestStreak: { $max: '$streak' }
                }
            },
            {
                $lookup: {
                    from: User.collection.name,
                    localField: '_id',
                    foreignField: '_id',
                    as: 'player'
                }
            },
            {
                $unwind: '$player'
            },
            {
                $project: {
                    _id: 0,
                    userId: { $toString: '$_id' },
                    username: '$player.username',
                    totalScore: 1,
                    totalChallenges: 1,
                    bestStreak: 1
                }
            },
            {
                $sort: {
                    totalScore: -1,
                    bestStreak: -1,
                    username: 1
                }
            },
            {
                $limit: 100
            }
        ]);

        const data = rows.map((player, index) => ({
            rank: index + 1,
            ...player
        }));

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error('Leaderboard error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to load leaderboard.'
        });
    }
};

module.exports = {
    saveProgress,
    getTodayProgress,
    getUserStats,
    getLeaderboard
};