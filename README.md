# TaskFlow – Smart Task Management

**Organize Your Tasks. Manage Your Time. Achieve More.**

TaskFlow is a full-stack task management application designed to help users organize their daily tasks, manage priorities, and track their progress.

The project is being developed using modern web technologies, with a focus on backend development, RESTful APIs, authentication, and database management.

## 🚀 Technologies Used

### Backend
- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- JSON Web Token (JWT)
- bcryptjs

### Frontend
- React
- TypeScript
- Vite

### Tools
- Git & GitHub
- Postman
- Neon (PostgreSQL Hosting)

## ✨ Implemented Features

- User Registration and Login.
- Password Hashing using bcryptjs.
- JWT-based Authentication.
- Protected API Routes.
- Create, Read, Update, and Delete Tasks (CRUD).
- Task Priorities: Low, Medium, High.
- Task Statuses: To Do, In Progress, Done.
- Create, Read, Update, and Delete Categories.
- User-specific Tasks and Categories.
- PostgreSQL Database Integration using Prisma ORM.

## 🛠️ Project Structure

```text
TaskFlow/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── package.json
│   └── prisma.config.ts
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Seyoda1/TaskFlow.git
cd TaskFlow
```

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Environment Variables

Create a `.env` file inside the `backend` folder:

```env
PORT=3000
DATABASE_URL="your_neon_pooled_database_url"
DIRECT_URL="your_neon_direct_database_url"
JWT_SECRET="your_secret_key"
```

Replace the placeholder values with your own credentials.

### 4. Database Setup

Run Prisma migrations and generate the Prisma Client:

```bash
npx prisma migrate deploy
npx prisma generate
```

### 5. Start the Backend Server

```bash
npm run dev
```

The backend server will run at:

`http://localhost:3000`

### 6. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Protected authentication test route |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Get user's tasks |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

### Categories

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/categories` | Create a category |
| GET | `/api/categories` | Get user's categories |
| PATCH | `/api/categories/:id` | Update a category |
| DELETE | `/api/categories/:id` | Delete a category |

**Note:** Task and category endpoints require a valid JWT token in the Authorization header:

```text
Authorization: Bearer YOUR_TOKEN
```

## 🗺️ Planned Features

The following features are planned for future development:

- Task Search and Filtering.
- Arabic and English Language Support.
- Dark and Light Themes.
- Dashboard Statistics.
- Kanban Board.
- Calendar View.
- Fully Responsive User Interface.
- Frontend and Backend Integration.

## 👨‍💻 Author

**AlSayed Ibrahim AlSayed Rohiem**

- GitHub: [@Seyoda1](https://github.com/Seyoda1)

---

*TaskFlow is an ongoing project. More features and improvements are coming soon.*