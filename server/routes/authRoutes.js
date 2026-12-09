import express from "express";
import { getMe, login, register, updateProfile } from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";

const authRouter = express.Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/me", protect, getMe);
authRouter.put("/profile", protect, updateProfile);

export default authRouter;
