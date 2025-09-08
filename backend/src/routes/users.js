// backend/src/routes/users.js
const express = require('express');
const { listUsers, createUser, deleteUser } = require('../controllers/userController');
const authenticate = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

const router = express.Router();

// Admin only routes
router.get('/', authenticate, requireRole('admin'), listUsers);
router.post('/', authenticate, requireRole('admin'), createUser);
router.delete('/:id', authenticate, requireRole('admin'), deleteUser);

module.exports = router;
