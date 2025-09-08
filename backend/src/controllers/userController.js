// backend/src/controllers/userController.js
const User = require('../models/User');
const Activity = require('../models/Activity');

// List all agents (admin only)
const listUsers = async (req, res) => {
    try {
        const users = await User.find({ role: 'agent' }).select('-password -refreshToken').sort({ createdAt: -1 });
        res.json({ data: users });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Create new agent (admin only)
const createUser = async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    try {
        const user = new User({ name, email, password, role: 'agent' });
        await user.save();

        await Activity.create({
            user: req.user._id,
            action: 'create-agent',
            message: `Admin created agent ${email}`
        });

        res.json({ ok: true, data: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

// Delete agent (admin only)
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user || user.role !== 'agent') return res.status(404).json({ message: 'Agent not found' });

        await User.findByIdAndDelete(req.params.id);

        await Activity.create({
            user: req.user._id,
            action: 'delete-agent',
            message: `Admin deleted agent ${user.email}`
        });

        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { listUsers, createUser, deleteUser };
