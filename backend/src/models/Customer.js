const mongoose = require('mongoose');
const authenticate = require('../middleware/auth'); // ✅ corrected
const NoteSchema = new mongoose.Schema({
    text: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
});

const CustomerSchema = new mongoose.Schema({
    name: String,
    company: String,
    email: String,
    phone: String,
    notes: [NoteSchema],
    tags: [String],
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    deals: [String]
}, { timestamps: true });

module.exports = mongoose.model('Customer', CustomerSchema);
