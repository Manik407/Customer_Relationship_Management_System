// backend/server.js
require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const connectDB = require('./src/config/db');

// Import routes
const authRoutes = require('./src/routes/auth');
const leadsRoutes = require('./src/routes/leads');
const usersRoutes = require('./src/routes/users');
const customersRoutes = require('./src/routes/customers');
const tasksRoutes = require('./src/routes/tasks');
const activityRoutes = require('./src/routes/activity');
const dashboardRoutes = require('./src/routes/dashboard');
const analyticsRoutes = require('./src/routes/analytics');

const app = express();

app.set("trust proxy", 1);


// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(
    cors({
        origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
        credentials: true,
    })
);

// Connect to MongoDB
connectDB(process.env.MONGO_URI);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/leads', leadsRoutes);
app.use('/api/customers', customersRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/analytics', analyticsRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true, ts: Date.now() }));

// Start server
const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(`🚀 Server running on port ${port}`);
    console.log(`CLIENT_ORIGIN = ${process.env.CLIENT_ORIGIN}`);
});
