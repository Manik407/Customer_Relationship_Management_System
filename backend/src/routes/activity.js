const express = require("express");
const Activity = require("../models/Activity");
const authenticate = require("../middleware/auth");


const router = express.Router();

// GET activity feed with optional limit
router.get("/", authenticate, async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        const activities = await Activity.find()
            .sort({ createdAt: -1 }) // newest first
            .limit(Number(limit));

        res.json({ data: activities });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// (Optional) create activity
router.post("/", authenticate, async (req, res) => {
    try {
        const { message } = req.body;
        const activity = new Activity({
            message,
            user: req.user._id,
        });
        await activity.save();
        res.json({ data: activity });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
