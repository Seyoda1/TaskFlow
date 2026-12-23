# TaskFlow

**Organize Your Tasks. Manage Your Time. Achieve More.**

TaskFlow is a full-stack task management application that helps users
organize tasks, manage priorities, group work into categories, and track
task progress.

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

-   User registration and login APIs.
-   Password hashing using bcryptjs.
-   JWT-based authentication.
-   Protected API routes.
-   Task CRUD operations.
-   Category CRUD operations.
-   Task priorities: Low, Medium, and High.
-   Task statuses: To Do, In Progress, and Done.
-   User-specific tasks and categories.
-   Task search.
-   Task filtering by status and priority.
-   PostgreSQL integration using Prisma ORM.

### Frontend

-   React and TypeScript setup.
-   Login page.
-   Registration page.
-   Navigation between login and registration.
-   API service for sending requests to the backend.
-   Authentication service for login and registration requests.
-   Frontend-to-backend connection test.

The login and registration forms are connected to the backend in code,
but end-to-end testing through the browser is still pending.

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
│   │   └── services/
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

Run the Prisma commands:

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

Open a second terminal and move to the frontend directory:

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

### Tasks

  Method   Endpoint           Description
  -------- ------------------ ------------------------------------
  POST     `/api/tasks`       Create a task
  GET      `/api/tasks`       Get the authenticated user's tasks
  PATCH    `/api/tasks/:id`   Update a task
  DELETE   `/api/tasks/:id`   Delete a task

The tasks API also supports search and filtering by status and priority.

### Categories

  Method   Endpoint                Description
  -------- ----------------------- -----------------------------------------
  POST     `/api/categories`       Create a category
  GET      `/api/categories`       Get the authenticated user's categories
  PATCH    `/api/categories/:id`   Update a category
  DELETE   `/api/categories/:id`   Delete a category

Task and category endpoints require a valid JWT access token in the
request header:

``` text
Authorization: Bearer YOUR_TOKEN
```

## Development Status

TaskFlow is an ongoing project. The backend core features and initial
frontend authentication pages have been implemented.

### Completed

-   Backend setup and database connection.
-   User registration and login APIs.
-   JWT authentication and protected API routes.
-   Task and category CRUD operations.
-   Task search and filtering.
-   Initial frontend setup.
-   Login and registration page interfaces.
-   Frontend routing and API service setup.

### In Progress

-   Testing registration and login through the frontend.
-   JWT token storage and authentication state management.
-   Protected frontend routes.
-   Dashboard interface.
-   Connecting task and category management to the frontend.

### Planned

-   Arabic and English language support.
-   Dark and light themes.
-   Dashboard statistics.
-   Kanban board.
-   Calendar view.
-   Responsive interface improvements.

## Author

**AlSayed Ibrahim AlSayed Rohiem**

-   GitHub: [@Seyoda1](https://github.com/Seyoda1)

------------------------------------------------------------------------

TaskFlow is a learning and development project. Features and
documentation will be updated as development continues.
