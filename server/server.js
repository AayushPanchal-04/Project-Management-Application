import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import workspaceRouter from "./routes/workspaceRoutes.js";
import projectRouter from "./routes/projectRoutes.js";
import taskRouter from "./routes/taskRoutes.js";
import commentRouter from "./routes/commentRoutes.js";
import { protect } from './middlewares/authMiddleware.js';
import authRouter from './routes/authRoutes.js';
import { inngest, functions } from './inngest/index.js';
import { serve } from "inngest/express";

const app = express();

// Frontends allowed to call this API (no trailing slash)
const allowedOrigins = [
    'https://project-management-application-sloo.vercel.app',
    'http://localhost:5173',
    ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((url) => url.trim()) : []),
];

app.use(express.json());
app.use(cors({
    origin: (origin, callback) => {
        // Requests without an Origin (server-to-server, e.g. Inngest, curl) are allowed
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        // Other sites get no CORS headers, so the browser blocks them
        return callback(null, false);
    },
    credentials: true,
}));

app.get('/', (req, res) => res.send('Server is live!'));

// Webhooks
app.use("/api/inngest", serve({ client: inngest, functions }));

// Routes
app.use("/api/auth", authRouter);
app.use("/api/workspaces", protect, workspaceRouter);
app.use("/api/projects", protect, projectRouter);
app.use("/api/tasks", protect, taskRouter);
app.use("/api/comments", protect, commentRouter);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));