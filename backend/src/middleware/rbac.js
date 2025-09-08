const requireRole = (...roles) => (req, res, next) => {
    if (!req.user) return res.status(401).end();
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
    next();
};

const ownerOrAdmin = (modelName) => async (req, res, next) => {
    if (req.user.role === 'admin') return next();
    const Model = require(`../models/${modelName}`);
    const doc = await Model.findById(req.params.id);
    if (!doc) return res.status(404).end();
    const owner = doc.owner || doc.assignedAgent || doc.owner;
    if (owner && owner.toString() === req.user._id.toString()) return next();
    return res.status(403).json({ message: 'Not owner' });
};

module.exports = { requireRole, ownerOrAdmin };
