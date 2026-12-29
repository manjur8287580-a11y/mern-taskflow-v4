# TaskFlow v4 — MERN Stack Project

A clean, full-stack **MERN (MongoDB, Express, React, Node.js)** Task & Project Tracker deployed live on **Vercel** and hosted on **GitHub**.

- **Live Web App:** https://mern-taskflow-v4.vercel.app/
- **API Health Check:** https://mern-taskflow-v4.vercel.app/api/health
- **GitHub Repository:** https://github.com/manjur8287580-a11y/mern-taskflow-v4
- **Project Demonstration PDF:** [`docs/TaskFlow_v4_Demo.pdf`](docs/TaskFlow_v4_Demo.pdf)

![TaskFlow v4 Live Preview](docs/live-preview.png)

## Tech Stack
- **MongoDB + Mongoose:** `server/models/Task.js` (automatically connects when `MONGODB_URI` is set; gracefully falls back to seeded in-memory demo mode if omitted)
- **Express.js + Node.js:** `server/app.js`, `server/index.js`, and Vercel serverless entry `api/index.js`
- **React 18 + Vite:** `client/src/App.jsx` with live stats, task creation, status cycling, search, and filters

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | API & database connection status |
| `GET` | `/api/tasks` | List tasks (`?status=`, `?priority=`, `?search=`) |
| `POST` | `/api/tasks` | Create a new task |
| `PATCH` | `/api/tasks/:id` | Update task status, priority, or details |
| `DELETE` | `/api/tasks/:id` | Delete a task |

## Local Development
```bash
# 1. Install backend dependencies & start Express API (port 5000)
npm install
npm start

# 2. In a second terminal, start React + Vite dev server (port 5173)
cd client
npm install
npm run dev
```
