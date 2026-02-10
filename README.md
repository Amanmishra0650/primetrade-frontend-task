# Scalable Web App with Auth + Dashboard (Assignment Template)

This repo contains:
- **Backend API**: Node.js + Express + MongoDB (Mongoose), JWT auth, bcrypt hashing
- **Frontend**: React (Vite) + TailwindCSS, protected routes, forms + validation, dashboard CRUD

## 1) Prereqs
- Node.js 18+
- MongoDB (local or Atlas)

## 2) Setup (Local)

### Backend
```bash
cd apps/api
cp .env.example .env
# edit MONGO_URI + JWT_SECRET
npm install
npm run dev
```
API runs on `http://localhost:4000`

### Frontend
```bash
cd apps/frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`

## 3) API Endpoints (Quick)
- POST `/api/auth/signup`
- POST `/api/auth/login`
- GET `/api/me` (auth)
- PUT `/api/me` (auth)
- CRUD `/api/tasks` (auth)
  - GET `/api/tasks?query=&status=`

## 4) Postman
Import: `postman/primetrade-task.postman_collection.json`

## 5) Capturing “log files” (as requested)
From repo root, you can record logs like:
```bash
mkdir -p logs
# backend
(cd apps/api && npm run dev) 2>&1 | tee logs/backend.log
# frontend (in another terminal)
(cd apps/frontend && npm run dev) 2>&1 | tee logs/frontend.log
```

## 6) Notes on scaling for production
See `SCALING_NOTES.md`.
