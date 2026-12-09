import bcrypt from "bcryptjs";
import crypto from "crypto";
import prisma from "../configs/prisma.js";
import { signToken } from "../middlewares/authMiddleware.js";

// Never send the password hash to the client
const publicUser = ({ password, ...user }) => user;

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

// Simple built-in avatar: the user's initial on a coloured circle (SVG data URI)
const defaultAvatar = (name) => {
    const colors = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899"];
    const letter = (name.trim()[0] || "U").toUpperCase().replace(/[^A-Z0-9]/, "U");
    const color = colors[name.length % colors.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><circle cx="32" cy="32" r="32" fill="${color}"/><text x="50%" y="50%" dy=".35em" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" fill="#fff">${letter}</text></svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
};

// Register a new account
export const register = async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const email = normalizeEmail(req.body.email);
        const { password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email and password are required" });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const existing = await prisma.user.findUnique({ where: { email }, omit: { password: false } });
        if (existing && existing.password) {
            return res.status(400).json({ message: "An account with this email already exists" });
        }

        const hashed = await bcrypt.hash(password, 10);

        // Accounts that existed before (created via the old sign-in provider) have no
        // password yet: registering with the same email sets one and keeps their data.
        const user = existing
            ? await prisma.user.update({ where: { id: existing.id }, data: { name, password: hashed, image: existing.image || defaultAvatar(name) } })
            : await prisma.user.create({ data: { id: crypto.randomUUID(), name, email, password: hashed, image: defaultAvatar(name) } });

        res.status(201).json({ token: signToken(user.id), user: publicUser(user) });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.code || error.message });
    }
};

// Log in with email and password
export const login = async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);
        const { password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await prisma.user.findUnique({ where: { email }, omit: { password: false } });
        if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        res.json({ token: signToken(user.id), user: publicUser(user) });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.code || error.message });
    }
};

// Get the logged-in user
export const getMe = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({ where: { id: req.userId } });
        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }
        res.json({ user: publicUser(user) });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.code || error.message });
    }
};

// Update name / image, and optionally the password
export const updateProfile = async (req, res) => {
    try {
        const { name, image, currentPassword, newPassword } = req.body;
        const data = {};

        if (name !== undefined) {
            if (!String(name).trim()) return res.status(400).json({ message: "Name cannot be empty" });
            data.name = String(name).trim();
        }
        if (image !== undefined) data.image = String(image);

        if (newPassword) {
            if (newPassword.length < 6) {
                return res.status(400).json({ message: "Password must be at least 6 characters" });
            }
            const user = await prisma.user.findUnique({ where: { id: req.userId }, omit: { password: false } });
            if (!user?.password || !(await bcrypt.compare(currentPassword || "", user.password))) {
                return res.status(400).json({ message: "Current password is incorrect" });
            }
            data.password = await bcrypt.hash(newPassword, 10);
        }

        const user = await prisma.user.update({ where: { id: req.userId }, data });
        res.json({ user: publicUser(user), message: "Profile updated" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.code || error.message });
    }
};
