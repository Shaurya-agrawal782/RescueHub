# 🚀 Deployment Guide: Git Push → Render

Step-by-step instructions to push your code to GitHub and deploy on Render.

---

## PART 1: Initialize Git Repository Locally

### Step 1.1: Initialize Git in Project Directory
```bash
cd "d:/projects/sih project"
git init
```
✅ Creates `.git` folder (hidden)

### Step 1.2: Add All Files to Staging (except .env)
```bash
git add .
```
✅ Stages all files including `.env.example` but NOT `.env` (protected by .gitignore)

### Step 1.3: Verify .env is NOT Staged
```bash
git status
```
**Expected output:**
```
Changes to be committed:
  new file:   .gitignore
  new file:   SETUP_GUIDE.md
  new file:   ...
  
Untracked files:
  server/.env     ← Should NOT be in staged files!
```

❌ **If you see `server/.env` in staged files:**
```bash
git reset HEAD server/.env
git rm --cached server/.env
```

### Step 1.4: Create Initial Commit
```bash
git commit -m "Initial commit: RescueHub Emergency Animal Rescue platform with security improvements"
```
✅ All code committed locally

### Step 1.5: Verify Commit
```bash
git log --oneline
```
Should show:
```
abc1234 Initial commit: Pawsitive Animal Rescue application with security improvements
```

---

## PART 2: Create GitHub Repository

### Step 2.1: Create New Repository on GitHub
1. Go to https://github.com/new
2. **Repository Name:** `rescuehub` (or your preferred name)
3. **Description:** "Animal rescue coordination platform with live reporting and NGO management"
4. **Visibility:** Public (or Private if preferred)
5. **DO NOT** initialize with README (you already have one)
6. **DO NOT** add .gitignore (you already have one)
7. Click **Create repository**

### Step 2.2: Note Your Repository URL
Copy the HTTPS URL:
```
https://github.com/YOUR_USERNAME/rescuehub.git
```
(Replace `YOUR_USERNAME` with your actual GitHub username)

---

## PART 3: Connect Local Git to GitHub

### Step 3.1: Add Remote Origin
```bash
git remote add origin https://github.com/YOUR_USERNAME/rescuehub.git
```
✅ Links local repo to GitHub

### Step 3.2: Verify Remote Connection
```bash
git remote -v
```
Should show:
```
origin  https://github.com/YOUR_USERNAME/rescuehub.git (fetch)
origin  https://github.com/YOUR_USERNAME/rescuehub.git (push)
```

### Step 3.3: Rename Branch to Main (if still on master)
```bash
git branch -M main
```
✅ Ensures consistent naming with GitHub

### Step 3.4: Push Code to GitHub
```bash
git push -u origin main
```

⏳ **If prompted for authentication:**
- Use personal access token (PAT) instead of password
- Create at: https://github.com/settings/tokens
- Scopes needed: `repo` (full control of private repositories)

✅ **On success:**
```
Enumerating objects: 250, done.
Counting objects: 100% (250/250), done.
Delta compression using up to 8 threads
Compressing objects: 100% (180/180), done.
Writing objects: 100% (250/250), 2.5 MiB | 500 KiB/s, done.
...
To https://github.com/YOUR_USERNAME/rescuehub.git
 * [new branch]      main -> main
Branch 'main' set up to track remote branch 'main' from 'origin'.
```

### Step 3.5: Verify on GitHub
1. Go to https://github.com/YOUR_USERNAME/pawsitive-animal-rescue
2. You should see all your files there
3. ✅ `.env` file should NOT be visible (protected by .gitignore)

---

## PART 4: Prepare for Render Deployment

### Step 4.1: Create Backend Build Script
We need to ensure dependencies are installed on Render.

Check if `server/package.json` has these scripts:
```bash
cat server/package.json | grep -A 10 '"scripts"'
```

**Current scripts should be:**
```json
"scripts": {
  "start": "node index.js",
  "dev": "nodemon index.js",
  "seed": "node seed.js"
}
```

✅ Good! The `start` script is already there.

### Step 4.2: Create Client Build Script
Check `client/package.json`:
```bash
cat client/package.json | grep -A 10 '"scripts"'
```

**Should have:**
```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0",
  "preview": "vite preview"
}
```

✅ Good! The `build` script is there.

### Step 4.3: Create Render Configuration Files

#### Create Root `package.json` for Monorepo
```bash
cat > "d:/projects/sih project/package.json" << 'EOF'
{
  "name": "rescuehub",
  "version": "1.0.0",
  "description": "Animal rescue coordination platform",
  "private": true,
  "scripts": {
    "install-all": "npm --prefix server install && npm --prefix client install",
    "dev": "concurrently \"npm --prefix server run dev\" \"npm --prefix client run dev\"",
    "build": "npm --prefix client run build",
    "start": "npm --prefix server start"
  },
  "devDependencies": {
    "concurrently": "^8.2.0"
  }
}
EOF
```

### Step 4.4: Create Render Configuration File
Create `.render.yaml` for automated deployment:

```bash
cat > "d:/projects/sih project/.render.yaml" << 'EOF'
services:
  - type: web
    name: rescuehub-backend
    rootDir: server
    runtime: node
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 5000

  - type: static
    name: rescuehub-frontend
    rootDir: client
    buildCommand: npm install && npm run build
    staticPublishPath: dist
    envVars:
      - key: VITE_API_URL
        value: https://rescuehub-backend.onrender.com/api
EOF
```

### Step 4.5: Commit Configuration Files
```bash
cd "d:/projects/sih project"
git add package.json .render.yaml
git commit -m "Add Render deployment configuration"
git push
```

---

## PART 5: Deploy on Render

### Step 5.1: Create Render Account
1. Go to https://render.com
2. Click **Sign Up**
3. Use GitHub account to sign up (easier for integration)
4. Authorize Render to access your GitHub repositories
5. ✅ Account created

### Step 5.2: Create Backend Service

#### 5.2.1: New Web Service
1. Go to https://dashboard.render.com
2. Click **New +** button
3. Select **Web Service**
4. Choose **Deploy from a Git Repository**
5. Click **Connect GitHub**

#### 5.2.2: Select Repository
1. Find and select `rescuehub`
2. Click **Connect**

#### 5.2.3: Configure Backend Service
Fill in these fields:

| Field | Value |
|-------|-------|
| **Name** | `rescuehub-backend` |
| **Environment** | `Node` |
| **Region** | `Singapore` (or closest to you) |
| **Branch** | `main` |
| **Build Command** | `cd server && npm install` |
| **Start Command** | `cd server && npm start` |
| **Runtime** | `node-18` |

#### 5.2.4: Add Environment Variables
Click **Advanced** → **Add Environment Variables**

Add these:
```
MONGO_URI = mongodb+srv://[username]:[password]@cluster.mongodb.net/pawsitive?retryWrites=true&w=majority
JWT_SECRET = [your_strong_secret_key]
NODE_ENV = production
PORT = 5000
```

✅ **Note:** Copy values from your local `.env` file

#### 5.2.5: Deploy
Click **Create Web Service**

⏳ Render will:
- Clone your GitHub repository
- Install dependencies
- Start the backend server
- Generate a URL (e.g., `https://rescuehub-backend.onrender.com`)

✅ **Wait until it says "Live"** (usually 2-5 minutes)

### Step 5.3: Test Backend Deployment
```bash
curl https://rescuehub-backend.onrender.com/api/health
```

Should return:
```json
{"status":"OK","message":"RescueHub API is running"}
```

✅ Backend is live!

### Step 5.4: Create Frontend Service

#### 5.4.1: New Static Site
1. Go to https://dashboard.render.com
2. Click **New +**
3. Select **Static Site**
4. Choose **Deploy from a Git Repository**
5. Click **Connect GitHub** (if not already done)

#### 5.4.2: Select Repository & Configure
Fill in:

| Field | Value |
|-------|-------|
| **Name** | `rescuehub-frontend` |
| **Environment** | `Node` |
| **Region** | `Singapore` |
| **Branch** | `main` |
| **Build Command** | `cd client && npm install && npm run build` |
| **Publish Directory** | `client/dist` |

#### 5.4.3: Add Environment Variables
```
VITE_API_URL = https://rescuehub-backend.onrender.com/api
```

#### 5.4.4: Deploy
Click **Create Static Site**

⏳ Render will:
- Install frontend dependencies
- Build React app with Vite
- Generate URL (e.g., `https://rescuehub-frontend.onrender.com`)

✅ **Wait until you see "Live"**

### Step 5.5: Test Frontend Deployment
1. Visit `https://rescuehub-frontend.onrender.com`
2. You should see the landing page
3. ✅ Frontend is live!

---

## PART 6: Verify Everything Works

### Step 6.1: Test User Registration
1. Open frontend: `https://pawsitive-frontend.onrender.com`
2. Click **Register**
3. Create account with valid email
4. ✅ Should redirect to home page

### Step 6.2: Test Login
1. Go back to register page
2. Try to register again with same email
3. ✅ Should show "Email already registered"

### Step 6.3: Test NGO Registration
1. Go to **NGO Register** page
2. Fill in NGO details
3. ✅ Should show "Registration successful. Please wait for admin verification."

### Step 6.4: Check Logs
In Render dashboard:
1. Click on **pawsitive-backend** service
2. Go to **Logs** tab
3. Look for:
   ```
   ✅ MongoDB Connected: ...
   🐾 Pawsitive API running on port 5000
   ```
   ✅ If you see these, database connection works!

---

## PART 7: Advanced Configuration

### Step 7.1: Add Custom Domain (Optional)
1. In Render dashboard → **pawsitive-frontend** or **pawsitive-backend**
2. Click **Settings**
3. Go to **Custom Domain**
4. Add your domain
5. Follow DNS configuration instructions

### Step 7.2: Enable Auto-Deploy
By default, Render auto-deploys when you push to `main` branch.
✅ Already enabled!

To deploy manually:
1. Go to service dashboard
2. Click **Manual Deploy** → **Deploy latest commit**

### Step 7.3: Monitor Performance
1. Go to each service dashboard
2. Check **Metrics** tab:
   - CPU usage
   - Memory usage
   - Response times
   - Error rates

### Step 7.4: Set Up Notifications
1. Service dashboard → **Settings**
2. → **Notifications**
3. Enable email alerts for:
   - Deploy failures
   - High memory usage
   - Service down

---

## PART 8: Troubleshooting

### Issue: Backend Build Fails
**Error:** `npm: command not found`

**Solution:**
1. Render dashboard → **pawsitive-backend**
2. → **Settings**
3. → **Build & Deploy**
4. Change **Build Command** to:
   ```
   npm --prefix server install
   ```

### Issue: Frontend Shows Blank Page
**Error:** "Cannot GET /"

**Solution:**
1. Check **Publish Directory** is set to `client/dist`
2. Verify build command: `cd client && npm install && npm run build`
3. Redeploy manually

### Issue: API Connection Error on Frontend
**Error:** "Cannot connect to backend"

**Solution:**
1. Check frontend environment variables
2. `VITE_API_URL` should be: `https://pawsitive-backend.onrender.com/api`
3. Restart frontend service

### Issue: MongoDB Connection Error
**Error:** "Could not connect to any servers in your MongoDB Atlas cluster"

**Solution:**
1. Go to MongoDB Atlas
2. **Network Access** → **Add IP Address**
3. Add **Render's IP range**: `0.0.0.0/0` (or specific IPs)
4. Click **Confirm**
5. Restart backend service on Render

### Issue: Slow First Request
**Normal!** Free tier Render instances sleep after 15 min of inactivity.
- First request after sleep ~30 seconds
- Upgrade to paid plan for always-on instances

---

## PART 9: Production Checklist

- [ ] Code pushed to GitHub main branch
- [ ] Backend service deployed and showing "Live"
- [ ] Frontend service deployed and showing "Live"
- [ ] Backend health check returns 200
- [ ] Frontend loads without errors
- [ ] User registration works
- [ ] MongoDB connection logs show success
- [ ] Environment variables set correctly on Render
- [ ] `.env` file NOT in git (check .gitignore)
- [ ] Custom domain configured (if using one)
- [ ] Monitoring/alerts enabled
- [ ] Documentation updated with live URLs

---

## PART 10: Update Documentation

Create `DEPLOYMENT.md` in your repo:

```bash
cat > "d:/projects/sih project/DEPLOYMENT.md" << 'EOF'
# 🚀 Deployment Status

## Live URLs

### Backend
- **URL:** https://rescuehub-backend.onrender.com
- **API Documentation:** See SETUP_GUIDE.md
- **Status:** Check [Render Dashboard](https://dashboard.render.com)

### Frontend
- **URL:** https://rescuehub-frontend.onrender.com
- **Status:** Check [Render Dashboard](https://dashboard.render.com)

## Environment
- **Database:** MongoDB Atlas (Cluster0)
- **Backend Runtime:** Node.js 18
- **Frontend Build:** Vite
- **Deployment Platform:** Render

## Deployment Commands

### Manual Deploy
```bash
# Trigger redeploy via GitHub
git push origin main

# Or manually via Render dashboard
# → Service → Manual Deploy → Deploy latest commit
```

### Monitoring
- Render dashboard: https://dashboard.render.com
- Monitor logs, CPU, memory, response times

## Troubleshooting
See SETUP_GUIDE.md for common issues
EOF
```

### Commit and Push
```bash
git add DEPLOYMENT.md
git commit -m "Add deployment documentation"
git push
```

---

## SUMMARY

### What You Did
✅ Initialized local git repo
✅ Created GitHub repository
✅ Pushed code to GitHub
✅ Created backend service on Render
✅ Created frontend service on Render
✅ Configured environment variables
✅ Verified live deployment

### Live Services
- **Backend:** `https://pawsitive-backend.onrender.com/api`
- **Frontend:** `https://pawsitive-frontend.onrender.com`

### Next Steps
1. Share the frontend URL with users
2. Monitor performance in Render dashboard
3. Set up CI/CD for automatic deployments (already enabled)
4. Scale services if traffic increases

---

## Quick Reference

### Git Commands Used
```bash
git init                    # Initialize repo
git add .                   # Stage files
git commit -m "..."         # Commit
git remote add origin <url> # Add GitHub
git push -u origin main     # Push to GitHub
```

### Render Deployment
- Backend: Render Web Service (Node.js)
- Frontend: Render Static Site (Vite build)
- Auto-deploy on git push to main

### Monitoring
- Render Dashboard: https://dashboard.render.com
- Check logs for errors
- Monitor CPU/memory usage
- Set up alerts

---

**Deployment Complete!** 🎉
