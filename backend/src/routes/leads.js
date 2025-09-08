// backend/src/routes/leads.js
const express = require('express');
const mongoose = require('mongoose');
const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const authenticate = require('../middleware/auth');
const { ownerOrAdmin } = require('../middleware/rbac');

const router = express.Router();

// Helper: sanitize payload so we don't try to store empty strings into ObjectId fields
function sanitizeLeadPayload(body) {
    const payload = { ...body };

    // remove empty strings
    Object.keys(payload).forEach((k) => {
        if (typeof payload[k] === 'string' && payload[k].trim() === '') {
            delete payload[k];
        }
    });

    // if assignedAgent exists and is not a valid ObjectId, remove it
    if (payload.assignedAgent && !mongoose.Types.ObjectId.isValid(payload.assignedAgent)) {
        delete payload.assignedAgent;
    }

    return payload;
}

// List leads
router.get('/', authenticate, async (req, res) => {
    try {
        let leads = await Lead.find().populate('assignedAgent', 'name email');
        if (req.user.role === 'agent') {
            leads = leads.filter(
                (l) => l.assignedAgent?._id.toString() === req.user._id.toString()
            );
        }
        res.json({ data: leads });
    } catch (err) {
        console.error('GET /api/leads error:', err.stack || err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create lead
router.post('/', authenticate, async (req, res) => {
    try {
        const payload = sanitizeLeadPayload(req.body);

        // Basic server-side validation
        if (!payload.name || !payload.email || !payload.phone) {
            return res.status(400).json({ message: 'name, email and phone are required' });
        }

        const lead = new Lead(payload);
        await lead.save();

        // Log activity (wrap in try in case Activity fails)
        try {
            await Activity.create({
                type: 'Lead Created',
                user: req.user._id,
                target: lead._id,
                message: `${req.user.name} created lead ${lead.name}`,
            });
        } catch (actErr) {
            console.error('Activity log failed:', actErr.stack || actErr);
        }

        // Return the created lead (populated assignedAgent)
        const populated = await Lead.findById(lead._id).populate('assignedAgent', 'name email');
        res.status(201).json({ data: populated });
    } catch (err) {
        // Log full error for debugging
        console.error('POST /api/leads error:', err.stack || err);
        // If mongoose validation error, give a 400
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).json({ message: 'Server error' });
    }
});

// Update lead
router.patch('/:id', authenticate, ownerOrAdmin('Lead'), async (req, res) => {
    try {
        const payload = sanitizeLeadPayload(req.body);
        const lead = await Lead.findByIdAndUpdate(req.params.id, payload, { new: true }).populate('assignedAgent', 'name email');

        // Log activity
        try {
            await Activity.create({
                type: 'Lead Updated',
                user: req.user._id,
                target: lead._id,
                message: `${req.user.name} updated lead ${lead.name}`,
            });
        } catch (actErr) {
            console.error('Activity log failed:', actErr.stack || actErr);
        }

        res.json({ data: lead });
    } catch (err) {
        console.error('PATCH /api/leads/:id error:', err.stack || err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete lead (archive)
router.delete('/:id', authenticate, ownerOrAdmin('Lead'), async (req, res) => {
    try {
        const lead = await Lead.findByIdAndUpdate(req.params.id, { archived: true }, { new: true });

        try {
            await Activity.create({
                type: 'Lead Archived',
                user: req.user._id,
                target: lead._id,
                message: `${req.user.name} archived lead ${lead.name}`,
            });
        } catch (actErr) {
            console.error('Activity log failed:', actErr.stack || actErr);
        }

        res.json({ ok: true });
    } catch (err) {
        console.error('DELETE /api/leads/:id error:', err.stack || err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Convert lead to customer
router.post('/:id/convert', authenticate, ownerOrAdmin('Lead'), async (req, res) => {
    try {
        const lead = await Lead.findById(req.params.id);
        if (!lead) return res.status(404).json({ message: 'Lead not found' });
        lead.archived = true;
        await lead.save();

        try {
            await Activity.create({
                type: 'Lead Converted',
                user: req.user._id,
                target: lead._id,
                message: `${req.user.name} converted lead ${lead.name} to customer`,
            });
        } catch (actErr) {
            console.error('Activity log failed:', actErr.stack || actErr);
        }

        res.json({ data: lead });
    } catch (err) {
        console.error('POST /api/leads/:id/convert error:', err.stack || err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
