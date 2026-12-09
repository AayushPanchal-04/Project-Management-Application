import express from "express";
import { addWorkspaceMember, createWorkspace, deleteWorkspace, getUserWorkspaces } from "../controllers/workspaceController.js";

const workspaceRouter = express.Router();

workspaceRouter.get("/", getUserWorkspaces);
workspaceRouter.post("/", createWorkspace);
workspaceRouter.post("/:id/members", addWorkspaceMember);
workspaceRouter.delete("/:id", deleteWorkspace);

export default workspaceRouter;
