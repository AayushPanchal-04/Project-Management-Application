# Project Management Application

A full-stack project management app where teams organize work into **workspaces**, **projects**, and **tasks**. Authentication is built in (email + password, bcrypt-hashed, JWT sessions), the API is an **Express + Prisma** server backed by **PostgreSQL (Neon)**, and the UI is a **React + Vite + Tailwind** SPA.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [1. Clone the repository](#1-clone-the-repository)
  - [2. Set up the server](#2-set-up-the-server)
  - [3. Set up the client](#3-set-up-the-client)
  - [4. Run both apps](#4-run-both-apps)
- [Environment Variables](#environment-variables)
- [How Workspaces Work](#how-workspaces-work)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Available Scripts](#available-scripts)
- [Troubleshooting](#troubleshooting)

---

## Features

- **Authentication** — built-in sign up / sign in with email + password (bcrypt hashes, JWT tokens), profile and password management
- **Workspaces** — create workspaces, add members by email, assign `ADMIN` / `MEMBER` roles
- **Role-based permissions** — `ADMIN` vs `MEMBER` per workspace
- **Projects** — create, edit, delete, with status, priority, progress, and start/end dates
- **Tasks** — create, update, delete, assign to members, with status/type/priority and due dates
- **Comments** on tasks
- **Team management** — invite members, add project members
- **Dashboard** — stats, charts (recharts), recent activity, task summaries
- **Calendar** view for project tasks
- **Dark / light theme** toggle (persisted to localStorage)
- **Email notifications** — task assignment + due-date reminders via Inngest + SMTP
- **Cascade deletes** — deleting a workspace/project removes its projects/tasks/comments

---

## Tech Stack

**Client**

| Package | Purpose |
| --- | --- |
| React 19 + Vite 7 | SPA framework / build tool |
| Tailwind CSS 4 | Styling |
| Redux Toolkit | Global state (`workspace`, `theme` slices) |
| React Router 7 | Routing |
| axios | HTTP client |
| lucide-react | Icons |
| recharts | Dashboard charts |
| react-hot-toast | Toasts |
| date-fns | Date formatting |

**Server**

| Package | Purpose |
| --- | --- |
| Express 5 | HTTP API |
| Prisma 6 | ORM (`@prisma/adapter-neon` driver adapter) |
| `@neondatabase/serverless` | Neon PostgreSQL driver |
| bcryptjs | Password hashing |
| jsonwebtoken | Session tokens (JWT) |
| Inngest | Background jobs (task emails) |
| Nodemailer | Sending task emails |
| CORS, dotenv, nodemon | Standard tooling |

---

## Project Structure

```
project-management/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── app/store.js        # Redux store
│   │   ├── components/         # Reusable UI (ProjectCard, Sidebar, WorkspaceDropdown, ...)
│   │   ├── configs/api.js      # axios instance (baseURL = VITE_BASEURL)
│   │   ├── context/AuthContext.jsx # Auth state: login, register, logout, getToken
│   │   ├── features/           # Redux slices: workspaceSlice.js, themeSlice.js
│   │   ├── pages/              # Layout, Login, Dashboard, Projects, ProjectDetails, TaskDetails, Team, Settings
│   │   ├── App.jsx             # Routes
│   │   └── main.jsx            # Entry point (AuthProvider + Redux Provider)
│   └── .env                    # Client environment variables
│
└── server/                     # Express API
    ├── configs/                # prisma.js, nodemailer.js
    ├── controllers/            # authController, workspaceController, projectController, taskController, commentController
    ├── middlewares/            # authMiddleware.js (protect: verifies JWT)
    ├── routes/                 # authRoutes, workspaceRoutes, projectRoutes, taskRoutes, commentRoutes
    ├── inngest/index.js        # Task assignment / reminder email jobs
    ├── prisma/schema.prisma    # Database schema
    ├── server.js               # Entry point
    └── .env                    # Server environment variables
```

---

## Prerequisites

- **Node.js 18+** (Node 20+ recommended) and npm
- A **PostgreSQL** database — a free [Neon](https://neon.tech) project works out of the box
- (Optional) An **Inngest** account for email jobs
- (Optional) An SMTP provider (e.g. [Brevo](https://brevo.com)) to actually send emails

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/AayushPanchal-04/Project-Management-Application.git
cd Project-Management-Application
```

> **Note:** `.env` files are intentionally **not** committed (they contain secrets). You must create them yourself in the next steps.

### 2. Set up the server

```bash
cd server
npm install
```

Create `server/.env` (see [Environment Variables](#environment-variables) for the full list):

```env
NODE_ENV="development"

JWT_SECRET="a-long-random-string"   # e.g. node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

DATABASE_URL="postgresql://user:password@host-pooler.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://user:password@host.aws.neon.tech/neondb?sslmode=require"

INNGEST_EVENT_KEY="xxxxxxxxxxxxxxxxxxxx"
INNGEST_SIGNING_KEY="signkey-prod-xxxxxxxxxxxxxxxxxxxx"

SENDER_EMAIL="you@example.com"
SMTP_USER="your_smtp_login"
SMTP_PASS="your_smtp_password"
```

Push the schema to your database (creates all tables):

```bash
npx prisma db push
```

Generate the Prisma client and start the API:

```bash
npm run server
```

You should see `Server running on port 5000`. Check it with `http://localhost:5000/` → `Server is live!`

### 3. Set up the client

In a **second terminal**:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_BASEURL=http://localhost:5000
```

> `VITE_BASEURL` must point at your running API server, with **no trailing slash**.

### 4. Run both apps

```bash
# Terminal 1
cd server && npm run server     # http://localhost:5000

# Terminal 2
cd client && npm run dev        # http://localhost:5173
```

Open **http://localhost:5173**, sign up, and create a workspace.

---

## Environment Variables

### `server/.env`

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | No | `development` or `production`. Defaults to development. |
| `PORT` | No | API port. Defaults to `5000`. |
| `JWT_SECRET` | **Yes** | Secret used to sign login tokens. Use a long random string. **Never expose this.** Changing it logs everyone out. |
| `DATABASE_URL` | **Yes** | Pooled PostgreSQL connection string. |
| `DIRECT_URL` | **Yes** | Direct (non-pooled) connection string. Used by Prisma for migrations. |
| `INNGEST_EVENT_KEY` | No | Inngest event key for sending events. |
| `INNGEST_SIGNING_KEY` | No | Inngest signing key for the `/api/inngest` endpoint. |
| `SENDER_EMAIL` | No | From-address for notification emails. |
| `SMTP_USER` | No | SMTP login. |
| `SMTP_PASS` | No | SMTP password. |

### `client/.env`

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_BASEURL` | **Yes** | Base URL of the API, e.g. `http://localhost:5000` (no trailing slash). |

> Vite only exposes variables prefixed with `VITE_`. After editing `client/.env`, restart the dev server.

---

## How Auth & Workspaces Work

1. **Sign up / sign in** — `POST /api/auth/register` and `POST /api/auth/login` return a JWT (valid 7 days). Passwords are stored as bcrypt hashes and never returned by the API.
2. The client keeps the token in `localStorage` (`AuthContext`) and sends it as `Authorization: Bearer <token>`. On a `401` it logs the user out.
3. **Workspaces** are created in the app (`POST /api/workspaces`); the creator becomes `ADMIN`.
4. **Members** — a workspace admin adds an existing user by email (Team → Invite Member) as `ADMIN` or `MEMBER`. The person must have signed up first.
5. Deleting a workspace (admins only) cascades to its projects, tasks and comments.

**Permissions:** destructive and administrative actions require the user to be an `ADMIN` of the workspace.

---

## API Reference

All routes except `/`, `/api/inngest`, `/api/auth/register` and `/api/auth/login` require authentication. Send the JWT as a Bearer token:

```
Authorization: Bearer <token>
```

The client obtains it via `getToken()` from `client/src/context/AuthContext.jsx`.

### Auth — `/api/auth`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/register` | Body `{ name, email, password }` (password ≥ 6 chars). Returns `{ token, user }`. |
| `POST` | `/login` | Body `{ email, password }`. Returns `{ token, user }`. |
| `GET` | `/me` | Current user. |
| `PUT` | `/profile` | Body `{ name?, image?, currentPassword?, newPassword? }`. |

### Workspaces — `/api/workspaces`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Get all workspaces for the signed-in user (with members, projects, tasks, comments). |
| `POST` | `/` | Create a workspace. Body `{ name, description? }`. Creator becomes `ADMIN`. |
| `POST` | `/:id/members` | Add an existing user. Body `{ email, role: "ADMIN" \| "MEMBER" }`. Requires `ADMIN`. |
| `DELETE` | `/:id` | Delete a workspace. Requires `ADMIN`. |

### Projects — `/api/projects`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/` | Create a project. Requires `ADMIN`. |
| `PUT` | `/` | Update a project. Requires `ADMIN`. |
| `DELETE` | `/:projectId` | Delete a project and its tasks/members/comments. Requires `ADMIN` or the project lead. |
| `POST` | `/:projectId/addMember` | Add a member to a project. |

### Tasks — `/api/tasks`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/` | Create a task. |
| `PUT` | `/:id` | Update a task (status, type, priority, assignee, etc.). |
| `POST` | `/delete` | Delete a task. |

### Comments — `/api/comments`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/` | Add a comment to a task. |
| `GET` | `/:taskId` | Get all comments for a task. |

### Other

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Health check — returns `Server is live!` |
| `*` | `/api/inngest` | Inngest handler (webhook sync + email jobs). |

---

## Database Schema

Defined in `server/prisma/schema.prisma`. Core models:

- **User** — app account (`id` = UUID, unique `email`, bcrypt `password` hash). Has workspaces, owned projects, assigned tasks, comments.
- **Workspace** — (`id` = UUID). Unique `slug`, owner, members, projects.
- **WorkspaceMember** — join table with a `WorkspaceRole` (`ADMIN` / `MEMBER`). Unique per `(userId, workspaceId)`.
- **Project** — belongs to a workspace, has a `team_lead` (owner), `ProjectStatus`, `Priority`, `progress`, dates, members, tasks.
- **ProjectMember** — join table. Unique per `(userId, projectId)`.
- **Task** — belongs to a project, has an assignee, `TaskStatus`, `TaskType`, `Priority`, `due_date`, comments.
- **Comment** — belongs to a task and a user.

Enums: `WorkspaceRole`, `TaskStatus` (`TODO` / `IN_PROGRESS` / `DONE`), `TaskType` (`TASK` / `BUG` / `FEATURE` / `IMPROVEMENT` / `OTHER`), `ProjectStatus` (`ACTIVE` / `PLANNING` / `COMPLETED` / `ON_HOLD` / `CANCELLED`), `Priority` (`LOW` / `MEDIUM` / `HIGH`).

All child relations use `onDelete: Cascade`, so deleting a workspace removes its projects → tasks → comments.

---

## Available Scripts

### Server (`server/`)

| Command | Description |
| --- | --- |
| `npm run server` | Start the API with nodemon (auto-restart on changes) |
| `npm start` | Generate the Prisma client, then start with plain node |
| `npx prisma db push` | Sync the Prisma schema to the database |
| `npx prisma generate` | Regenerate the Prisma client |
| `npx prisma studio` | Open a GUI to browse the database |

### Client (`client/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server (http://localhost:5173) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

---

## Troubleshooting

**Stuck on the "Create Workspace" screen**
Your account doesn't belong to any workspace yet. Create one, or ask a workspace admin to add your email.

**"No account found with this email" when adding a member**
The person has to sign up first; then add them again.

**`Unauthorized` / logged out unexpectedly**
The token is missing, expired (7 days) or was signed with a different `JWT_SECRET`. Sign in again.

**Existing accounts from the old Clerk setup**
They have no password yet. Use **Sign up** with the same email to set one; existing workspaces and data are kept.

**`npm install` hangs on the server / Prisma prompt**
The `postinstall` script runs `npx prisma generate`. Install the Prisma CLI first if it prompts:

```bash
npm install prisma@^6.15.0 --save-dev
npm install
```

**Emails never arrive**
`SENDER_EMAIL`, `SMTP_USER`, and `SMTP_PASS` ship as placeholders. Set real SMTP credentials for assignment and reminder emails to be delivered. Task emails also require Inngest (`INNGEST_EVENT_KEY` / `INNGEST_SIGNING_KEY`).

**Changes to `.env` have no effect**
Both Vite and Node read env vars at startup. Restart the dev server after editing `.env`.

**Prisma client errors after changing the schema**
Re-run `npx prisma generate` (and `npx prisma db push` if the schema changed).

---

## License

ISC
