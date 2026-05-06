# 🚀 Smart Team Task Manager

A **portfolio-level** full-stack task management application with a beautiful glassmorphism UI, drag-and-drop Kanban board, role-based access control, and real-time analytics dashboard.

![Tech Stack](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?style=flat&logo=mongodb)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?style=flat&logo=tailwindcss)

---

## ✨ Features

### 🎨 UI/UX
- **Glassmorphism design** with backdrop blur, translucent panels, glow effects
- **Dark / Light mode** toggle (persisted in localStorage)
- **Framer Motion** animations — page transitions, card lifts, modal entrances
- **Fully responsive** — mobile sidebar with overlay, touch-friendly drag handles
- **Custom scrollbars**, skeleton loaders, tooltips, and micro-interactions

### 📋 Task Management
- **Drag & Drop Kanban** board (Todo → In Progress → Done) via `@dnd-kit`
- **Overdue task highlighting** — red border pulse animation + badge
- **Priority levels** — High / Medium / Low with color-coded badges
- **Tagging system** — comma-separated tags with hashtag display
- **Search & filter** — real-time search + priority filter
- **Task assignment** — assign tasks to team members

### 📊 Dashboard Analytics
- **Area chart** — task activity over last 7 days
- **Pie chart** — priority breakdown
- **Bar chart** — tasks by status
- **Member leaderboard** — top assignees with progress bars
- **6 KPI stat cards** with icons and color-coded glows

### 🔐 Authentication & Authorization
- **JWT authentication** — secure, stateless, 7-day expiry
- **Role-based access control** — Admin / Member roles
- **First user = Admin** automatically
- **Protected routes** on frontend + middleware on backend
- **Admin capabilities**: manage users, change roles, delete any task

---

## 🗂️ Project Structure

```
smart-task-manager/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   ├── userController.js
│   │   └── statsController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── tasks.js
│   │   ├── users.js
│   │   └── stats.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── kanban/
    │   │   │   ├── KanbanColumn.jsx
    │   │   │   ├── TaskCard.jsx
    │   │   │   └── TaskModal.jsx
    │   │   └── layout/
    │   │       └── AppLayout.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── ThemeContext.jsx
    │   ├── pages/
    │   │   ├── DashboardPage.jsx
    │   │   ├── KanbanPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   └── TeamPage.jsx
    │   ├── utils/
    │   │   ├── api.js
    │   │   └── helpers.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    └── vite.config.js
```

---

## 🛠️ Tech Stack

| Layer       | Technology                                    |
|-------------|-----------------------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS, Framer Motion   |
| Drag & Drop | @dnd-kit/core, @dnd-kit/sortable              |
| Charts      | Recharts                                      |
| Backend     | Node.js, Express.js                           |
| Database    | MongoDB, Mongoose                             |
| Auth        | JWT (jsonwebtoken), bcryptjs                  |
| Validation  | express-validator                             |
| HTTP Client | Axios                                         |
| Dates       | date-fns                                      |
| Toasts      | react-hot-toast                               |
| Icons       | react-icons (Remix Icons)                     |

---

## 🚀 Local Development

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/smart-task-manager.git
cd smart-task-manager

# Install backend deps
cd backend
npm install

# Install frontend deps
cd ../frontend
npm install
```

### 2. Environment Variables

```bash
# backend/.env (copy from .env.example)
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart-task-manager
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

```bash
# frontend/.env (optional)
VITE_API_URL=/api
```

### 3. Run Development Servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

App runs at: **http://localhost:5173**
API runs at: **http://localhost:5000**

---

## 🚂 Railway Deployment

Railway is the easiest way to deploy both services. Here's the step-by-step:

### Step 1: Prepare MongoDB Atlas
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) → Create free cluster
2. **Database Access** → Add user (username + password)
3. **Network Access** → Add `0.0.0.0/0` (allow all)
4. **Connect** → Copy the connection string (replace `<password>`)

### Step 2: Deploy Backend on Railway
1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select your repo → Choose the **`backend`** folder as root
3. Add **Environment Variables**:
   ```
   PORT=5000
   MONGO_URI=<your_atlas_uri>
   JWT_SECRET=<long_random_string>
   JWT_EXPIRE=7d
   CLIENT_URL=<your_frontend_url>  ← fill after frontend deploy
   NODE_ENV=production
   ```
4. Railway auto-detects Node.js and runs `npm start`
5. Copy the generated backend URL (e.g., `https://api-xxx.up.railway.app`)

### Step 3: Deploy Frontend on Railway
1. New Project → Deploy from GitHub → Choose **`frontend`** folder as root
2. Add **Environment Variables**:
   ```
   VITE_API_URL=https://api-xxx.up.railway.app/api
   ```
3. Set **Build Command**: `npm run build`
4. Set **Start Command**: `npx serve dist -l $PORT`
   - Install serve first: add `"serve": "^14.0.0"` to dependencies
5. Deploy → Copy frontend URL

### Step 4: Update CORS
Go back to backend service → update `CLIENT_URL` to your frontend URL → Redeploy.

### Step 5: Verify
- Visit your frontend URL
- Register (first user = Admin)
- Start creating tasks!

### Alternative: Use Railway's Monorepo feature
Railway can deploy both services from a single repo using **`railway.toml`**:

```toml
[build]
builder = "nixpacks"

[[services]]
name = "backend"
source = "backend"
startCommand = "node server.js"

[[services]]
name = "frontend"
source = "frontend"
buildCommand = "npm run build"
startCommand = "npx serve dist -l $PORT"
```

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks (with filters) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| PATCH | `/api/tasks/reorder` | Reorder tasks |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/team` | Get team (all roles) |
| GET | `/api/users` | Get all users (admin) |
| PUT | `/api/users/:id/role` | Update role (admin) |

### Stats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Get dashboard stats |

#### Task Query Params
```
GET /api/tasks?status=inprogress&priority=high&search=login&page=1&limit=20
```

---

## 🎭 Role Capabilities

| Feature | Admin | Member |
|---------|-------|--------|
| Create tasks | ✅ | ✅ |
| Edit own tasks | ✅ | ✅ |
| Edit assigned tasks | ✅ | ✅ |
| Edit any task | ✅ | ❌ |
| Delete own tasks | ✅ | ✅ |
| Delete any task | ✅ | ❌ |
| View team list | ✅ | ✅ |
| Manage user roles | ✅ | ❌ |
| View all users | ✅ | ❌ |
| View dashboard | ✅ | ✅ |

---

## 📸 Pages Overview

1. **Login / Register** — Split-panel layout with animated floating orbs, gradient left panel
2. **Dashboard** — 6 KPI cards + 4 Recharts (area, pie, bar, leaderboard)
3. **Kanban Board** — 3-column DnD with search, filter, overdue alert
4. **Team** — Grid of member cards with role badges, admin role toggle

---

## 🔒 Security Notes

- Passwords are bcrypt-hashed (cost 12)
- JWT is verified on every protected route
- Role checks are enforced server-side (not just frontend)
- Input validated with `express-validator`
- CORS restricted to `CLIENT_URL`

---

## 🤝 Contributing

Pull requests welcome! For major changes, open an issue first.

## 📄 License

MIT © 2024
