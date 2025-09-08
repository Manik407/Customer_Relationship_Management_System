const express = require('express');
const Lead = require('../models/Lead');
const Task = require('../models/Task');
const Customer = require('../models/Customer');
const Activity = require('../models/Activity');
const authenticate = require('../middleware/auth');

const router = express.Router();

// Total leads by status
router.get('/leads-by-status', authenticate, async (req, res) => {
    try {
        const match = req.user.role === 'agent' ? { assignedAgent: req.user._id } : {};
        const leads = await Lead.aggregate([
            { $match: match },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);
        res.json(leads);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Total customers
router.get('/total-customers', authenticate, async (req, res) => {
    try {
        const match = req.user.role === 'agent' ? { owner: req.user._id } : {};
        const count = await Customer.countDocuments(match);
        res.json({ count });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// My open tasks
router.get('/open-tasks', authenticate, async (req, res) => {
    try {
        const match = req.user.role === 'agent' ? { owner: req.user._id, status: { $ne: 'Done' } } : { status: { $ne: 'Done' } };
        const count = await Task.countDocuments(match);
        res.json({ count });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Leads created per day (last 14 days)
router.get('/leads-per-day', authenticate, async (req, res) => {
    try {
        const match = req.user.role === 'agent' ? { assignedAgent: req.user._id } : {};
        const since = new Date();
        since.setDate(since.getDate() - 13); // last 14 days
        const leads = await Lead.aggregate([
            { $match: { ...match, createdAt: { $gte: since } } },
            { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ]);
        res.json(leads);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Recent activity feed (last 10 events)
router.get('/recent-activity', authenticate, async (req, res) => {
    try {
        const query = req.user.role === 'agent' ? { user: req.user._id } : {};
        const activities = await Activity.find(query).sort({ createdAt: -1 }).limit(10).populate('user', 'name role');
        res.json(activities);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
