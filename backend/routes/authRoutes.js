
const express = require('express');
const router = express.Router();

const { registerUser, loginUser } = require('../controllers/authController');
const protect = require('../middleware/authMiddleware');
const User = require('../models/user');

router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/verify', protect, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('username email');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Authentication verified!',
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to verify user'
        });
    }
});

module.exports = router;
