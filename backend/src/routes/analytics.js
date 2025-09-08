const express = require("express");
const router = express.Router();
const authenticate = require("../middleware/auth");
const Lead = require("../models/Lead");
const Customer = require("../models/Customer");
const Activity = require("../models/Activity"); // <- add this

// Last 14 days analytics
router.get("/last14days", authenticate, async (req, res) => {
    try {
        const today = new Date();
        const dates = [];
        const counts = [];

        for (let i = 13; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const formatted = date.toISOString().split("T")[0];
            dates.push(formatted);

            // Count leads + customers created on that date
            const leadCount = await Lead.countDocuments({
                createdAt: {
                    $gte: new Date(formatted + "T00:00:00"),
                    $lte: new Date(formatted + "T23:59:59"),
                },
            });

            const customerCount = await Customer.countDocuments({
                createdAt: {
                    $gte: new Date(formatted + "T00:00:00"),
                    $lte: new Date(formatted + "T23:59:59"),
                },
            });

            counts.push(leadCount + customerCount);
        }

        res.json({ dates, counts });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Recent activity feed (10 latest)
router.get("/recent", authenticate, async (req, res) => {
    try {
        const activities = await Activity.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate("user", "name email"); // optional: show user info
        res.json({ data: activities });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
