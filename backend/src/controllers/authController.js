// src/controllers/authController.js - Create this new file

const User = require('../models/User');
const jwt = require('jsonwebtoken');

const createAccessToken = (user) => {
    return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRES,
    });
};

const createRefreshToken = (user) => {
    return jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES,
    });
};

exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const user = new User({ name, email, password, role });
        await user.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const accessToken = createAccessToken(user);
        const refreshToken = createRefreshToken(user);

        // Save refresh token to cookie
        res.cookie('jid', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.json({
            accessToken,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.refreshSession = async (req, res) => {
    const token = req.cookies.jid;
    if (!token) {
        return res.status(401).json({ message: 'No refresh token' });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(payload.id);
        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }

        const accessToken = createAccessToken(user);
        res.json({
            accessToken,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (err) {
        res.status(401).json({ message: 'Invalid refresh token' });
    }
};

exports.logout = (req, res) => {
    res.cookie('jid', '', { httpOnly: true, expires: new Date(0) });
    res.json({ message: 'Logged out' });
};