
const mongoose = require('mongoose');

const guessSchema = new mongoose.Schema({
    country: {
        type: String,
        required: true
    },
    correct: {
        type: Boolean,
        required: true
    }
}, { _id: false });

const roundResultSchema = new mongoose.Schema({
    country: {
        type: String,
        required: true
    },
    won: {
        type: Boolean,
        required: true
    },
    attemptsUsed: {
        type: Number,
        required: true,
        min: 0,
        max: 6
    },
    points: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    }
}, { _id: false });

const gameProgressSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    date: {
        type: String,
        required: true
    },

    currentAnthem: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },

    score: {
        type: Number,
        default: 0,
        min: 0,
        max: 500
    },

    completed: {
        type: Boolean,
        default: false
    },

    streak: {
        type: Number,
        default: 0,
        min: 0
    },

    attempts: {
        type: Number,
        default: 6,
        min: 0,
        max: 6
    },

    guesses: {
        type: [guessSchema],
        default: []
    },

    roundResults: {
        type: [roundResultSchema],
        default: []
    },

    status: {
        type: String,
        enum: ['playing', 'won', 'lost', 'completed'],
        default: 'playing'
    }

}, { timestamps: true });

// One progress document per user per day
gameProgressSchema.index(
    { userId: 1, date: 1 },
    { unique: true }
);

const GameProgress = mongoose.model(
    'GameProgress',
    gameProgressSchema
);

module.exports = GameProgress;
