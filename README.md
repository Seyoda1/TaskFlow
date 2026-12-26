# TaskFlow

**Organize Your Tasks. Manage Your Time. Achieve More.**

TaskFlow is a task management project with an implemented backend REST API
for authentication, tasks, and categories. The initial React frontend
provides login and registration pages. The dashboard and frontend task
and category management remain to be built.

The project is being developed with React, TypeScript, Node.js, Express,
PostgreSQL, and Prisma. It focuses on building a practical task
management experience while applying concepts such as REST APIs,
authentication, database design, and frontend-backend integration.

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

TaskFlow is currently under development. The current implementation
focuses on the backend and the initial authentication pages.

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
-   Task PATCH preserves omitted fields. Send `null` for `dueDate` or
    `categoryId` to clear it. Categories can be assigned, reassigned, or removed.
-   Case-insensitive partial title search and filtering by status and priority.
-   Category name and color validation.

### Frontend

-   React, TypeScript, Vite, and React Router setup.
-   Login and registration forms with navigation, loading states, and errors.
-   API and authentication services wire the forms to the backend endpoints.

Token persistence, session restoration, logout, protected routes, and the
dashboard are not yet implemented. Task and category management are
currently available through the API. Browser end-to-end verification remains
pending. The registration form's minimum password length still needs alignment
with the backend policy.

## Project Structure

``` text
TaskFlow/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── package.json
│   └── prisma.config.ts
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── auth.service.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── vite.config.ts
│   └── package.json
└── README.md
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

Supplied due dates must be valid ISO date or timestamp strings. Category IDs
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

-   Backend setup and PostgreSQL integration through Prisma.
-   Authentication, task, and category APIs with user-scoped access.
-   JWT identity, authentication, task, and category input validation.
-   Task search and filtering, partial updates, and category reassignment.
-   Initial frontend setup, login and registration pages, routing, and API services.

### Next

-   Verify frontend authentication in the browser.
-   Align frontend password validation with the backend rules.
-   Implement token persistence and session restoration.
-   Add logout and protected frontend routes.
-   Build the dashboard.
-   Implement task and category management UI.

### Planned

-   Arabic and English language support.
-   Dark and light themes.
-   Dashboard statistics.
-   Kanban board.
-   Calendar view.
-   Further responsive interface improvements.

## Author

**AlSayed Ibrahim AlSayed Rohiem**

-   GitHub: [@Seyoda1](https://github.com/Seyoda1)

------------------------------------------------------------------------

TaskFlow is a learning and development project. Features and
documentation will be updated as development continues.
