# Employee Management System

A minimal full-stack employee directory with CRUD operations.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB Atlas (Mongoose)

## Features
- List employees
- Add, edit, and delete employees
- Search by name, email, or department
- Responsive minimal interface
- Server-side validation and basic error handling

## Project structure
```text
employee-management-system/
  client/
  server/
```

## Run locally

### 1. Requirements
Install Node.js (LTS) and create a MongoDB database (local MongoDB or MongoDB Atlas).

### 2. Backend
```bash
cd server
cp .env.example .env
```
Edit `server/.env` and set `MONGODB_URI` to your MongoDB connection string.

Then:
```bash
npm install
npm run dev
```
The API runs at `http://localhost:5000`.

### 3. Frontend
Open a second terminal:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

The frontend uses `VITE_API_URL` from `client/.env`. For local development its default is `http://localhost:5000/api`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/employees` | List employees; optional `?search=` |
| GET | `/api/employees/:id` | Get one employee |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |
| GET | `/api/health` | Health check |

Employee fields:
- `name` (required)
- `email` (required, unique)
- `department` (required)
- `position` (required)
- `phone` (optional)
- `startDate` (optional)

## Deploy

You will create accounts and supply your own secrets. Never commit `.env` files or paste database credentials into public code.

### A. MongoDB Atlas
1. Create a MongoDB Atlas project and cluster.
2. Create a database user with a strong password.
3. In Network Access, allow access from your backend host. For a simple first deployment, Atlas may offer a broad `0.0.0.0/0` rule; this is less restrictive, so use it only if necessary and secure the database user with a strong unique password. Prefer restricting access to the hosting provider's outbound IPs when available.
4. Copy the application's MongoDB connection string and replace the username, password, and database name.
5. Keep the URI private.

### B. Deploy the API to Render
1. Push this project to a GitHub repository.
2. In Render, create a **Web Service** connected to that repository.
3. Set **Root Directory** to `server`.
4. Set **Build Command** to `npm install`.
5. Set **Start Command** to `npm start`.
6. Add environment variables:
   - `MONGODB_URI` = your Atlas connection string
   - `CLIENT_ORIGIN` = your deployed Vercel frontend URL (add after deploying frontend; temporarily leave unset)
   - `NODE_ENV` = `production`
7. Deploy and copy the Render service URL, e.g. `https://your-api.onrender.com`.

### C. Deploy the frontend to Vercel
1. In Vercel, import the same GitHub repository.
2. Set **Root Directory** to `client`.
3. Framework preset: **Vite**.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Add environment variable:
   - `VITE_API_URL` = `https://your-api.onrender.com/api`
7. Deploy and copy the Vercel URL.

### D. Connect the two deployments
1. In Render, set `CLIENT_ORIGIN` to your exact Vercel URL (for example `https://your-app.vercel.app`).
2. Trigger a redeploy of the backend.
3. Open the Vercel URL and test adding, editing, searching, and deleting an employee.

## Important production notes
This is a starter project, not a hardened HR system. Before storing real employee information, add authentication, role-based access control, audit logging, rate limiting, stronger privacy controls, backups, and a privacy/legal review. Do not store sensitive personal data in this demo. Use synthetic data while testing.
