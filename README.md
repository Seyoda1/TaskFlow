# TaskFlow

**Organize Your Tasks. Manage Your Time. Achieve More.**

TaskFlow is a full-stack task management application. Its Node.js and
Express REST API uses PostgreSQL and Prisma for authentication, tasks, and
categories. The React, TypeScript, and Vite frontend includes a protected
dashboard connected to the API.

Users can sign in with JWT authentication, log out, and view their real
tasks and dashboard statistics. The dashboard supports multiple task drafts,
editing, deletion, and task status, priority, due date, and category
assignment. Light and Dark Mode preferences persist across visits, and the
dashboard layout adapts to smaller screens.

## The Problem

Managing tasks across notes, messages, or separate lists can make it
difficult to keep track of priorities, deadlines, and progress. Tasks
may be forgotten, duplicated, or left without a clear status.

## The Proposed Solution

TaskFlow aims to provide one place where users can:

-   Create and manage their tasks.
-   Organize tasks into categories.
-   Set a priority for each task.
-   Track progress using task statuses.
-   Search for tasks and filter them by status or priority.
-   Keep each user's tasks and categories separate through
    authentication.

## Who Can Use TaskFlow?

TaskFlow is intended for people who need a simple way to organize
personal or work-related tasks, including:

-   Students managing assignments, studying, and projects.
-   Individuals organizing daily responsibilities.
-   Freelancers keeping track of personal work and deliverables.
-   Small teams or collaborators who need a basic task organization
    tool. Team collaboration features are not implemented yet.

TaskFlow is currently under development. The backend and dashboard support
personal task management. Category management and additional productivity
features are still being developed.

## Technologies

### Backend

-   Node.js
-   Express.js
-   PostgreSQL
-   Prisma ORM
-   JSON Web Token (JWT)
-   bcryptjs

### Frontend

-   React
-   TypeScript
-   Vite
-   React Router

### Tools and Services

-   Git and GitHub
-   Postman
-   Neon PostgreSQL

## Current Features

### Backend

-   Registration and login APIs with input validation and bcryptjs password
    hashing. Registration requires at least 8 Unicode characters and at
    most 72 UTF-8 bytes for the password. Duplicate emails return `409`.
-   JWT authentication with identity claim validation and protected routes.
-   User-scoped task and category CRUD using PostgreSQL and Prisma.
-   Task input and due-date validation, descriptions, priorities
    (`LOW`, `MEDIUM`, `HIGH`), and statuses (`TODO`, `IN_PROGRESS`, `DONE`).
-   Task PATCH preserves omitted fields. Send `null` for `description`,
    `dueDate`, or `categoryId` to clear it. Categories can be assigned,
    reassigned, or removed.
-   Task creation accepts an optional UUID and returns the existing owned
    task on a repeated ID, preventing duplicate inserts while it exists.
-   Case-insensitive partial title search and filtering by status and priority.
-   Category name and color validation.

### Frontend

-   React, TypeScript, Vite, and React Router.
-   Login and registration forms with validation, loading states, and errors.
-   JWT session restoration, logout, and protected dashboard routing.
    The authentication token is kept in `sessionStorage`.
-   Temporary session verification failures offer Retry or Go to Login
    without clearing the stored token. An invalid or expired token is cleared.
-   Dashboard statistics calculated from real tasks, including completed,
    pending, and overdue counts.
-   Task cards showing status, priority, due date, and category when available.
-   Multiple task drafts submitted sequentially, with feedback for partial
    failures. Tasks can be edited, and deletion requires confirmation.
-   Task edits submit only changed fields. Creation retries reuse the draft's
    UUID and original payload.
-   Category selection when editing a task. The category API is implemented;
    a standalone category management interface is still pending.
-   Responsive sidebar and Navbar, Light/Dark Mode, and a theme preference
    saved in `localStorage`.

Task search and filtering are available through the backend API. Dashboard
search and filter controls are still pending. Browser QA and live
end-to-end integration testing remain unconfirmed.

## Project Structure

``` text
TaskFlow/
|-- backend/
|   |-- prisma/
|   |   |-- migrations/
|   |   |   |-- 20261217211631_init/migration.sql
|   |   |   `-- migration_lock.toml
|   |   `-- schema.prisma
|   |-- src/
|   |   |-- config/database.js
|   |   |-- controllers/
|   |   |   |-- auth.controller.js
|   |   |   |-- category.controller.js
|   |   |   `-- task.controller.js
|   |   |-- middlewares/auth.middleware.js
|   |   |-- routes/
|   |   |   |-- auth.routes.js
|   |   |   |-- category.routes.js
|   |   |   `-- task.routes.js
|   |   |-- app.js
|   |   `-- server.js
|   |-- package.json
|   `-- prisma.config.ts
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- assets/
|   |   |-- auth/AuthContext.tsx
|   |   |-- components/
|   |   |   |-- Navbar.tsx
|   |   |   |-- ProtectedRoute.tsx
|   |   |   |-- Sidebar.tsx
|   |   |   `-- TaskEditForm.tsx
|   |   |-- layouts/DashboardLayout.tsx
|   |   |-- pages/
|   |   |   |-- Dashboard.tsx
|   |   |   |-- Login.tsx
|   |   |   `-- Register.tsx
|   |   |-- services/
|   |   |   |-- api.ts
|   |   |   |-- auth.service.ts
|   |   |   `-- task.service.ts
|   |   |-- styles/DashboardLayout.css
|   |   |-- App.css
|   |   |-- App.tsx
|   |   |-- index.css
|   |   `-- main.tsx
|   |-- index.html
|   |-- package.json
|   |-- tsconfig.json
|   `-- vite.config.ts
`-- README.md
```

## Getting Started

### Requirements

-   Node.js and npm.
-   A PostgreSQL database. The project has been developed using Neon,
    but another PostgreSQL provider can be used.
-   Git.

### 1. Clone the Repository

``` bash
git clone https://github.com/Seyoda1/TaskFlow.git
cd TaskFlow
```

### 2. Set Up the Backend

From the repository root, run the following commands.

``` bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` directory:

``` env
PORT=3000
DATABASE_URL="your_pooled_database_url"
DIRECT_URL="your_direct_database_url"
JWT_SECRET="your_secret_key"
```

Replace the example values with your own database connection strings and
a secure JWT secret. Do not commit the `.env` file or share its values.

### 4. Set Up the Database

From the `backend` directory, run the Prisma commands:

``` bash
npx prisma migrate deploy
npx prisma generate
```

These commands apply the existing migrations and generate the Prisma
Client.

### 5. Start the Backend

From the `backend` directory:

``` bash
npm run dev
```

The backend runs at:

``` text
http://localhost:3000
```

### 6. Configure and Start the Frontend

Open a second terminal at the repository root and move to the frontend directory:

``` bash
cd frontend
npm install
```

Create a `.env` file inside `frontend`:

``` env
VITE_API_URL=http://localhost:3000
```

Then start the development server:

``` bash
npm run dev
```

Vite will display the local frontend URL in the terminal, usually:

``` text
http://localhost:5173
```

Keep both development servers running while using the application.

### Frontend Commands

From the `frontend` directory, the following commands are also available.

``` bash
npm run build
npm run lint
npm run preview
```

Preview serves the built frontend locally. Build it first with `npm run build`.

## API Endpoints

All endpoints are relative to the backend base URL:

``` text
http://localhost:3000
```

### Authentication

  Method   Endpoint               Description
  -------- ---------------------- ----------------------------------------
  POST     `/api/auth/register`   Register a new user
  POST     `/api/auth/login`      Log in an existing user
  GET      `/api/auth/me`         Protected authentication test endpoint

Registration accepts a JSON body such as

``` json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "ExamplePassword123"
}
```

Registration returns `201` on success, `400` for invalid input, and `409` for
an existing email. Login accepts `email` and `password` and returns `200`
with a token and user details on success, `400` for malformed input, or `401`
for incorrect credentials. `/api/auth/me` returns the verified token payload.

### Tasks

  Method   Endpoint           Description
  -------- ------------------ ------------------------------------
  POST     `/api/tasks`       Create a task
  GET      `/api/tasks`       Get the authenticated user's tasks
  PATCH    `/api/tasks/:id`   Update a task
  DELETE   `/api/tasks/:id`   Delete a task

New tasks default to `TODO`. The create endpoint ignores a client-supplied
`status`; use PATCH to change it after creation.

For retryable creation, the client can supply a UUID as `id`. A new task
returns `201`; a repeated ID owned by the same user returns the existing task
with `200` without updating it. An ID owned by another user returns `409`,
and an invalid UUID returns `400`. Clients may omit `id` to let Prisma generate
it. Reuse the same ID and payload for an uncertain request. If the original
task has been deleted, retrying can create it again.

The tasks API supports case-insensitive partial title search and filtering:

``` text
GET /api/tasks?search=report
GET /api/tasks?status=IN_PROGRESS
GET /api/tasks?search=report&status=TODO&priority=HIGH
```

Status values are `TODO`, `IN_PROGRESS`, and `DONE`. Priority values are
`LOW`, `MEDIUM`, and `HIGH`. Empty query values do not filter results.
Invalid search types and unsupported nonempty filter values return `400`.

Task PATCH accepts partial updates. Omitted fields remain unchanged. For
example, change the status or assign a category with

``` json
{ "status": "DONE" }
```

``` json
{ "categoryId": "CATEGORY_ID" }
```

To clear the task description, send `{"description": null}`.

To clear a due date and category association explicitly, send

``` json
{ "dueDate": null, "categoryId": null }
```

Supplied due dates must be valid calendar dates in `YYYY-MM-DD` format.
Timestamps are rejected. Dates are stored at UTC midnight using the existing
DateTime field and returned as ISO timestamps. For example, `2026-05-01`
is returned as `2026-05-01T00:00:00.000Z`. Omit `dueDate` on PATCH to preserve
it, or send `null` to clear it. Category IDs
must refer to the authenticated user's categories. Task creation returns
`201`, successful reads and updates return `200`, invalid input returns
`400`, and unavailable tasks or categories return `404`.

### Categories

  Method   Endpoint                Description
  -------- ----------------------- -----------------------------------------
  POST     `/api/categories`       Create a category
  GET      `/api/categories`       Get the authenticated user's categories
  PATCH    `/api/categories/:id`   Update a category
  DELETE   `/api/categories/:id`   Delete a category

Create a category with a required name, which is trimmed before storage:

``` json
{ "name": "Work", "color": "#2563eb" }
```

On creation, an omitted, `null`, or empty color defaults to `#64748b`.
Nonempty string colors, including non-hex values, are accepted. Whitespace-only
colors are rejected. PATCH preserves omitted fields and requires a nonempty
string when color is supplied.

Deleting a category preserves its tasks and clears their category association
according to the Prisma relation configuration. Category creation returns
`201`, successful reads, updates, and deletions return `200`, invalid input
returns `400`, and an unavailable category returns `404`.

Task and category endpoints require a valid JWT access token in the
request header:

``` text
Authorization: Bearer YOUR_TOKEN
```

## Development Status

### Completed

**Backend**

-   PostgreSQL integration through Prisma and user-scoped authentication,
    task, and category APIs.
-   JWT identity, registration, login, task, and category input validation.
-   Task search and filtering, partial updates, category reassignment, and
    date-only due dates.
-   Optional client-generated task IDs and safe replay of existing tasks.

**Frontend**

-   Login and registration, password validation, session restoration, logout,
    and protected routes.
-   Real task data, dashboard statistics, task cards, and multiple-draft
    creation, editing, and deletion.
-   Category selection during task editing, responsive layout, and persistent
    Light/Dark Mode.
-   Changed-field-only task edits, stable draft IDs for creation retries, and
    recoverable session verification with an explicit Retry action.

### Next

-   Arabic/English language switching with complete RTL/LTR support.
-   Further theme refinement.
-   Frontend task search and filtering.
-   Task card improvements and quick completion.
-   Delayed deletion with Undo.
-   Category management interface.
-   Responsive Sidebar improvements.
-   Dashboard overview improvements.
-   Keyboard shortcuts.
-   Final QA and regression testing, including browser, live API integration,
    and PostgreSQL concurrency checks.

### Possible Future Enhancements

-   Kanban board.
-   Calendar view.

## Author

**AlSayed Ibrahim AlSayed Rohiem**

-   GitHub: [@Seyoda1](https://github.com/Seyoda1)

------------------------------------------------------------------------

TaskFlow is a learning and development project. Features and
documentation will be updated as development continues.
