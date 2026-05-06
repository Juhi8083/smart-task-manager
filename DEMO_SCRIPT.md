# 🎬 Smart Task Manager — Demo Script (2–5 min)

A guided walkthrough for recording a portfolio demo video.

---

## 🎙️ INTRO (0:00 – 0:25)

> "Hey! I'm going to walk you through Smart Task Manager — a full-stack project I built using React, Node.js, MongoDB, and Tailwind CSS. It features role-based access control, a drag-and-drop Kanban board, real-time analytics, dark mode, and a glassmorphism UI design. Let's jump in."

**On screen:** Show the login page with the animated left panel.

---

## 🔐 AUTHENTICATION (0:25 – 0:50)

> "The app starts with a JWT-based auth flow. Let me register a new account — the very first user automatically becomes an Admin."

**Actions:**
1. Click **"Create one"** → go to Register page
2. Fill: Name = `Alex Admin`, Email = `alex@demo.com`, Password = `pass123`
3. Click **Create Account**
4. Show the toast notification and dashboard load

> "And just like that, we're in — authenticated, role assigned, dashboard loading."

---

## 📊 DASHBOARD (0:50 – 1:30)

> "The dashboard gives a full overview of team productivity."

**Actions:**
1. Point to the **6 stat cards** — Total Tasks, In Progress, Completed, Overdue, Todo, Team Members
2. Scroll to the **Area Chart** — "This shows task creation activity over the last 7 days"
3. Point to **Priority Pie Chart** — "Here's the priority breakdown — High, Medium, Low"
4. Point to **Status Bar Chart** — "And the current pipeline status"
5. Point to **Top Assignees** — "And which team members have the most work assigned to them"

> "All of this is powered by MongoDB aggregation pipelines in the backend, served through a single `/api/stats` endpoint."

---

## 🗂️ KANBAN BOARD (1:30 – 2:45)

> "The heart of the app — the Kanban board."

**Actions:**
1. Navigate to **Kanban Board** via sidebar
2. Click **+ New Task** → fill in:
   - Title: `Design login screen`
   - Description: `Create wireframes and Figma mockups`
   - Priority: High
   - Due Date: yesterday's date (to trigger overdue)
   - Tags: `design, ui`
3. Click **Create Task** — show it appear in Todo column

> "Each card shows the priority indicator, due date, assignee avatar, and tags."

4. **Demonstrate overdue highlighting** — the card has a red left border and pulsing glow because it's past due. Point to the red alert badge.

> "Overdue tasks are automatically detected and highlighted in red. There's also an overdue filter button at the top."

5. **Drag the card** from Todo → In Progress

> "The drag-and-drop is powered by @dnd-kit, and status changes are persisted to the backend in real-time."

6. Create another task → drag to **Done**

> "As tasks move to Done, the overdue detection stops."

7. **Demonstrate search** — type "design" in search bar, show filter working

8. Click **Edit** on a task → change priority, show modal → Update

> "The modal has full CRUD — title, description, status, priority, assignee, due date, and tags."

---

## 👥 TEAM PAGE (2:45 – 3:15)

> "The team page shows all workspace members."

**Actions:**
1. Navigate to **Team** via sidebar
2. Point to the **Admin** section with shield icon + amber badge
3. Point to the **member cards** — name, email, role, joined date, active status

> "As an Admin, I can click the three-dot menu on any member card to toggle their role between Admin and Member."

4. Demonstrate role change on a member (if there's a second user), show toast

---

## 🌙 DARK / LIGHT MODE (3:15 – 3:30)

> "The app supports dark and light mode with a single click."

**Actions:**
1. Click the **sun/moon icon** in the sidebar
2. Show light mode — note the color palette shifts, glass panels adapt
3. Toggle back to dark mode

> "The theme preference is persisted in localStorage — so it survives page refreshes."

---

## 🏗️ ARCHITECTURE HIGHLIGHT (3:30 – 4:00)

> "On the backend, I followed an MVC architecture."

**Show briefly (VSCode or diagram):**
```
backend/
  models/    → Mongoose schemas (User, Task)
  controllers/ → Business logic
  routes/    → Express route definitions
  middleware/ → JWT auth + role guard
```

> "Input validation is handled by express-validator. CORS is restricted to the frontend URL. Passwords are bcrypt-hashed. JWT tokens expire in 7 days."

---

## 🚀 DEPLOYMENT (4:00 – 4:20)

> "The app is deployed on Railway — the backend as a Node.js service, the frontend as a static Vite build, and MongoDB on Atlas."

**Show:** Live URL in browser, fast load time.

---

## 🎯 OUTRO (4:20 – 4:45)

> "So to summarize — this is a production-ready full-stack app with:
> - JWT auth and role-based access
> - Drag-and-drop Kanban board with real-time persistence
> - Analytics dashboard with Recharts
> - Overdue task detection
> - Glassmorphism dark/light UI with animations
> - Clean MVC architecture on the backend
>
> All the code is open-source and linked below. Thanks for watching!"

---

## 📋 RECORDING TIPS

- **Resolution:** 1920×1080 minimum
- **Browser:** Chrome with DevTools closed
- **Zoom:** 90% browser zoom looks best on camera
- **Pre-seed data:** Create 8–10 tasks before recording for visual richness
- **Cursor:** Use a cursor highlighter tool for visibility
- **Audio:** Record narration separately and sync in editing for cleaner takes
- **B-roll:** Add a 3-second clip of the code at the end for credibility

---

## 🔧 PRE-DEMO CHECKLIST

- [ ] MongoDB running (local or Atlas)
- [ ] Backend server running on port 5000
- [ ] Frontend running on port 5173
- [ ] Pre-created 2 accounts (Admin + Member)
- [ ] 8–10 tasks across all 3 columns
- [ ] At least 1 overdue task
- [ ] Dark mode enabled
- [ ] Browser zoom at 90%
- [ ] Screen recording software ready
