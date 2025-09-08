const mongoose = require('mongoose');
const authenticate = require('../middleware/auth'); // ✅ corrected
const LeadSchema = new mongoose.Schema({
    name: String,
    email: String,
    phone: String,
    status: { type: String, enum: ['New', 'In Progress', 'Closed Won', 'Closed Lost'], default: 'New' },
    source: String,
    assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    archived: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Lead', LeadSchema);
