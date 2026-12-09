import crypto from "crypto";
import prisma from "../configs/prisma.js";

const workspaceInclude = {
    members: { include: { user: true } },
    projects: {
        include: {
            tasks: { include: { assignee: true, comments: { include: { user: true } } } },
            members: { include: { user: true } },
        },
    },
    owner: true,
};

const isWorkspaceAdmin = (workspace, userId) =>
    workspace.members.some((member) => member.userId === userId && member.role === "ADMIN");

const makeSlug = (name) => {
    const base = String(name).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "workspace";
    return `${base}-${crypto.randomBytes(3).toString("hex")}`;
};

// Get all workspaces for user
export const getUserWorkspaces = async (req, res) => {
    try {
        const { userId } = req;

        const workspaces = await prisma.workspace.findMany({
            where: { members: { some: { userId } } },
            include: workspaceInclude,
        });
        res.json({ workspaces });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.code || error.message });
    }
};

// Create a workspace; the creator becomes its ADMIN
export const createWorkspace = async (req, res) => {
    try {
        const { userId } = req;
        const name = String(req.body.name || "").trim();
        const description = String(req.body.description || "").trim();
        const image_url = String(req.body.image_url || "").trim();

        if (!name) {
            return res.status(400).json({ message: "Workspace name is required" });
        }

        const workspace = await prisma.workspace.create({
            data: {
                id: crypto.randomUUID(),
                name,
                slug: makeSlug(name),
                description: description || null,
                image_url,
                ownerId: userId,
                members: { create: { userId, role: "ADMIN" } },
            },
            include: workspaceInclude,
        });

        res.status(201).json({ workspace, message: "Workspace created successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.code || error.message });
    }
};

// Add an existing user (by email) to a workspace. Admins only.
export const addWorkspaceMember = async (req, res) => {
    try {
        const { userId } = req;
        const { id } = req.params;
        const email = String(req.body.email || "").trim().toLowerCase();
        const role = req.body.role === "ADMIN" ? "ADMIN" : "MEMBER";

        const workspace = await prisma.workspace.findUnique({ where: { id }, include: { members: true } });
        if (!workspace) {
            return res.status(404).json({ message: "Workspace not found" });
        }
        if (!isWorkspaceAdmin(workspace, userId)) {
            return res.status(403).json({ message: "Only workspace admins can add members" });
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: "No account found with this email. Ask them to sign up first." });
        }
        if (workspace.members.some((member) => member.userId === user.id)) {
            return res.status(400).json({ message: "User is already a member of this workspace" });
        }

        await prisma.workspaceMember.create({ data: { userId: user.id, workspaceId: id, role } });

        res.json({ message: "Member added successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.code || error.message });
    }
};

// Delete workspace
export const deleteWorkspace = async (req, res) => {
    try {
        const { userId } = req;
        const { id } = req.params;

        const workspace = await prisma.workspace.findUnique({
            where: { id },
            include: { members: true },
        });

        if (!workspace) {
            return res.status(404).json({ message: "Workspace not found" });
        }

        if (!isWorkspaceAdmin(workspace, userId)) {
            return res.status(403).json({ message: "Only workspace admins can delete a workspace" });
        }

        // Cascading deletes handle projects/tasks/members
        await prisma.workspace.delete({ where: { id } });

        res.json({ message: "Workspace deleted successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.code || error.message });
    }
};
