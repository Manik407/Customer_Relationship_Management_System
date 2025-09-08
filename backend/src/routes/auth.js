// backend/src/routes/auth.js
const express = require("express");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const Activity = require("../models/Activity");
const sendMail = require("../utils/mailer");
const crypto = require("crypto");

const router = express.Router();

// --- helpers ---
const createAccessToken = (user) =>
    jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRES || "15m" }
    );

const createRefreshToken = (user) =>
    jwt.sign(
        { id: user._id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRES || "7d" }
    );

// cookie options helper — keep on root path so it's sent reliably to /api/*
const cookieOptionsForEnv = () => {
    // NOTE: For local dev we set secure:false. In production, set secure:true and SameSite:'None'
    const isProd = process.env.NODE_ENV === "production";
    return {
        httpOnly: true,
        secure: isProd, // set true in production (HTTPS)
        sameSite: isProd ? "None" : "Lax", // In prod set None (and secure:true). Lax for local dev reduces rejects.
        path: "/", // important — send cookie for all paths on this host
        // maxAge could be set here (ms) if desired
    };
};

// --- REGISTER ---
router.post(
    "/register",
    [
        body("name").notEmpty().withMessage("Name required"),
        body("email").isEmail().withMessage("Valid email required"),
        body("password").isLength({ min: 6 }).withMessage("Min 6 chars"),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.array() });

        const { name, email, password, role } = req.body;

        try {
            const user = new User({ name, email, password, role });
            await user.save();

            await Activity.create({
                user: user._id,
                action: "register",
                message: `User ${email} registered`,
            });

            res.json({ ok: true, user: { id: user._id, email: user.email } });
        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    }
);

// --- LOGIN ---
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ message: "Invalid credentials" });

    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);

    // store refresh token in DB
    user.refreshToken = refreshToken;
    await user.save();

    await Activity.create({
        user: user._id,
        action: "login",
        message: `${user.email} logged in`,
    });

    // Set cookie for entire domain (path '/')
    res.cookie("jid", refreshToken, cookieOptionsForEnv());

    res.json({
        accessToken,
        user: {
            id: user._id,
            name: user.name,
            role: user.role,
            email: user.email,
        },
    });
});

// --- REFRESH ---
router.post("/refresh", async (req, res) => {
    try {
        const token = req.cookies.jid;
        if (!token) {
            // clear stale cookie (safety)
            res.clearCookie("jid", cookieOptionsForEnv());
            return res.status(401).json({ message: "No refresh token" });
        }

        // debug log helpful while developing (remove in prod)
        // console.log("Refresh token received:", token);

        const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(payload.id);

        if (!user || user.refreshToken !== token) {
            // Provided cookie doesn't match stored token → clear cookie and return 401
            res.clearCookie("jid", cookieOptionsForEnv());
            return res.status(401).json({ message: "Invalid refresh token" });
        }

        // rotation: create new access + refresh tokens
        const accessToken = createAccessToken(user);
        const newRefreshToken = createRefreshToken(user);

        // save new refresh token to DB
        user.refreshToken = newRefreshToken;
        await user.save();

        // send new cookie
        res.cookie("jid", newRefreshToken, cookieOptionsForEnv());

        await Activity.create({
            user: user._id,
            action: "refresh",
            message: `${user.email} refreshed access token`,
        });

        res.json({
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                role: user.role,
                email: user.email,
            },
        });
    } catch (err) {
        // If verification fails or any error, clear cookie to avoid stale cookies
        try {
            res.clearCookie("jid", cookieOptionsForEnv());
        } catch (e) { }
        return res.status(401).json({ message: "Invalid token" });
    }
});

// --- LOGOUT ---
router.post("/logout", async (req, res) => {
    const token = req.cookies.jid;

    if (token) {
        try {
            const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
            await User.findByIdAndUpdate(payload.id, { refreshToken: null });

            await Activity.create({
                user: payload.id,
                action: "logout",
                message: `User logged out`,
            });

            // clear cookie
            res.clearCookie("jid", cookieOptionsForEnv());
        } catch (e) {
            // still clear cookie if something's off
            res.clearCookie("jid", cookieOptionsForEnv());
        }
    } else {
        // ensure cookie is cleared in any case
        res.clearCookie("jid", cookieOptionsForEnv());
    }

    res.json({ ok: true });
});

// --- FORGOT PASSWORD ---
router.post("/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });

        const token = crypto.randomBytes(32).toString("hex");
        user.resetPasswordToken = token;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 mins
        await user.save();

        const resetLink = `${process.env.CLIENT_ORIGIN}/reset-password?token=${token}`;

        await sendMail(
            user.email,
            "Password Reset Request",
            `<p>Hello ${user.name},</p>
       <p>You requested a password reset. Click the link below to reset your password:</p>
       <a href="${resetLink}">${resetLink}</a>
       <p>This link will expire in 15 minutes.</p>`
        );

        res.json({ ok: true, message: "Password reset email sent" });
    } catch (err) {
        console.error("forgot-password error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// --- RESET PASSWORD ---
router.post("/reset-password", async (req, res) => {
    try {
        const { token, password } = req.body;
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user) return res.status(400).json({ message: "Invalid or expired token" });

        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        await Activity.create({
            user: user._id,
            action: "password_reset",
            message: `${user.email} reset password`,
        });

        res.json({ ok: true, message: "Password reset successful" });
    } catch (err) {
        console.error("reset-password error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;