const express = require("express");
const Task = require("../models/Task");
const Activity = require("../models/Activity");
const authenticate = require("../middleware/auth");
const router = express.Router();

// GET all tasks
router.get("/", authenticate, async (req, res) => {
    try {
        const tasks = await Task.find()
            .populate("owner", "name email")
            .populate("relatedTo");
        res.json({ data: tasks });
    } catch (err) {
        console.error("Error fetching tasks:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// CREATE task
router.post("/", authenticate, async (req, res) => {
    try {
        const payload = { ...req.body };
        if (!payload.relatedTo) delete payload.relatedTo;

        const task = new Task(payload);
        await task.save();

        await Activity.create({
            type: "Task Created",
            user: req.user._id,
            target: task._id,
            message: `${req.user.name} created task ${task.title}`,
        });

        res.json({ data: task });
    } catch (err) {
        console.error("Task create error:", err.message);
        if (err.name === "ValidationError" || err.name === "CastError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).json({ message: "Server error" });
    }
});

// UPDATE task
router.patch("/:id", authenticate, async (req, res) => {
    try {
        const payload = { ...req.body };
        if (!payload.relatedTo) delete payload.relatedTo;

        const task = await Task.findByIdAndUpdate(req.params.id, payload, {
            new: true,
            runValidators: true,
        });

        if (!task) return res.status(404).json({ message: "Task not found" });

        await Activity.create({
            type: "Task Updated",
            user: req.user._id,
            target: task._id,
            message: `${req.user.name} updated task ${task.title}`,
        });

        res.json({ data: task });
    } catch (err) {
        console.error("Task update error:", err.message);
        if (err.name === "ValidationError" || err.name === "CastError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).json({ message: "Server error" });
    }
});

// DELETE task
router.delete("/:id", authenticate, async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);
        if (!task) return res.status(404).json({ message: "Task not found" });

        await Activity.create({
            type: "Task Deleted",
            user: req.user._id,
            target: task._id,
            message: `${req.user.name} deleted task ${task.title}`,
        });

        res.json({ ok: true });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
