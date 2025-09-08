const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const roles = ["admin", "agent"];

const UserSchema = new mongoose.Schema(
    {
        name: String,
        email: { type: String, unique: true, required: true },
        password: { type: String, required: true },
        role: { type: String, enum: roles, default: "agent" },
        refreshToken: { type: String, default: null },
        resetPasswordToken: { type: String, default: null },   // ✅ add
        resetPasswordExpires: { type: Date, default: null },   // ✅ add
    },
    { timestamps: true }
);

UserSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

UserSchema.methods.comparePassword = function (candidate) {
    return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model("User", UserSchema);
