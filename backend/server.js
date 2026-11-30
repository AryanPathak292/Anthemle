require('dotenv').config();
console.log(
    'JWT_SECRET loaded:',
    Boolean(process.env.JWT_SECRET)
);
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express');
const cors = require('cors');

const countryRoutes = require('./routes/countryRoutes');
const authRoutes = require('./routes/authRoutes');
const progressRoutes = require('./routes/progressRoutes');
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/countries', countryRoutes);
app.use('/api/auth', authRoutes);
// Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'Anthemle backend is running!'
    });
});
app.use('/api/progress', progressRoutes);
app.get('/api/db-health', async (req, res) => {
    try {
        const mongoose = require('mongoose');

        const connected = mongoose.connection.readyState === 1;

        res.status(200).json({
            success: true,
            database: connected ? 'CONNECTED' : 'NOT_CONNECTED'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
// Start server after database connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Anthemle server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
