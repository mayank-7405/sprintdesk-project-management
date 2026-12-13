# Deployment (Atlas + Render + Vercel)

## 1. Atlas
Network Access -> Add IP Address -> Allow access from anywhere (0.0.0.0/0), because Render's address changes. The database password is then the only barrier, so keep it long and private.

## 2. Backend on Render
New -> Web Service -> pick the GitHub repo.
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Environment: `MONGODB_URI`, `JWT_SECRET` (a new one), `JWT_EXPIRES_IN=1d`, `NODE_ENV=production`, `CLIENT_ORIGIN` (the Vercel URL, set after step 3)

Check `https://YOUR-API.onrender.com/api/health`. A free service sleeps when idle, so the first request can take about a minute.

## 3. Frontend on Vercel
Add New -> Project -> same repo.
- Root Directory: `frontend`
- Environment: `VITE_API_URL=https://YOUR-API.onrender.com/api`

## 4. Connect them
Put the Vercel URL (no trailing slash) in Render's `CLIENT_ORIGIN` and redeploy. Then register, create a project and a task on the live site.
