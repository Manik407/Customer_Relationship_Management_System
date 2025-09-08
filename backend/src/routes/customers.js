const express = require("express");
const Customer = require("../models/Customer");
const Activity = require("../models/Activity");
const authenticate = require("../middleware/auth");
const router = express.Router();

// GET all customers
router.get("/", authenticate, async (req, res) => {
    try {
        const customers = await Customer.find().populate("owner", "name email");
        res.json({ data: customers });
    } catch (err) {
        console.error("Error fetching customers:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// GET single customer
router.get("/:id", authenticate, async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id).populate(
            "owner",
            "name email"
        );
        if (!customer) return res.status(404).json({ message: "Customer not found" });
        res.json(customer);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// CREATE customer
router.post("/", authenticate, async (req, res) => {
    try {
        const payload = { ...req.body };

        const customer = new Customer(payload);
        await customer.save();

        await Activity.create({
            type: "Customer Created",
            user: req.user._id,
            target: customer._id,
            message: `${req.user.name} created customer ${customer.name}`,
        });

        res.json({ data: customer });
    } catch (err) {
        console.error("Customer create error:", err.message);
        if (err.name === "ValidationError" || err.name === "CastError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).json({ message: "Server error" });
    }
});

// UPDATE customer
router.patch("/:id", authenticate, async (req, res) => {
    try {
        const payload = { ...req.body };

        const customer = await Customer.findByIdAndUpdate(req.params.id, payload, {
            new: true,
            runValidators: true,
        });

        if (!customer) return res.status(404).json({ message: "Customer not found" });

        await Activity.create({
            type: "Customer Updated",
            user: req.user._id,
            target: customer._id,
            message: `${req.user.name} updated customer ${customer.name}`,
        });

        res.json({ data: customer });
    } catch (err) {
        console.error("Customer update error:", err.message);
        if (err.name === "ValidationError" || err.name === "CastError") {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).json({ message: "Server error" });
    }
});

// DELETE customer
router.delete("/:id", authenticate, async (req, res) => {
    try {
        const customer = await Customer.findByIdAndDelete(req.params.id);
        if (!customer) return res.status(404).json({ message: "Customer not found" });

        await Activity.create({
            type: "Customer Deleted",
            user: req.user._id,
            target: customer._id,
            message: `${req.user.name} deleted customer ${customer.name}`,
        });

        res.json({ ok: true });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ADD note to customer
router.post("/:id/notes", authenticate, async (req, res) => {
    try {
        const { text } = req.body;
        const customer = await Customer.findById(req.params.id);
        if (!customer) return res.status(404).json({ message: "Customer not found" });

        customer.notes.push({ text, date: new Date(), author: req.user._id });
        await customer.save();

        res.json({ data: customer });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
