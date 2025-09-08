const mongoose = require('mongoose');
const authenticate = require('../middleware/auth'); // ✅ corrected
const TaskSchema = new mongoose.Schema({
    title: String,
    dueDate: Date,
    status: { type: String, enum: ['Open', 'In Progress', 'Done'], default: 'Open' },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    relatedTo: { type: mongoose.Schema.Types.ObjectId, refPath: 'relatedModel' },
    relatedModel: { type: String, enum: ['Lead', 'Customer'] },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);
