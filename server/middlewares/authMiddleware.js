import jwt from "jsonwebtoken";

export const signToken = (userId) =>
    jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Verifies the "Authorization: Bearer <token>" header and exposes the user id
// as req.userId (and req.auth() for the existing controllers).
export const protect = async (req, res, next) => {
    try {
        const header = req.headers.authorization || "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : null;

        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { userId } = jwt.verify(token, process.env.JWT_SECRET);
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        req.userId = userId;
        req.auth = () => ({ userId });

        return next();
    } catch (error) {
        res.status(401).json({ message: "Session expired, please log in again" });
    }
};
