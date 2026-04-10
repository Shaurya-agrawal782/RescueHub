# ✅ Developer Checklist - Post-Improvement

Use this checklist when setting up or deploying the application after the recent improvements.

## 🔐 Security Setup

- [ ] **Created `.env` file** from `.env.example`
  ```bash
  cp server/.env.example server/.env
  ```
  
- [ ] **Added MongoDB URI** to `.env`
  - [ ] Username and password are correct
  - [ ] Database name is `pawsitive`
  - [ ] Connection string includes retry parameters
  
- [ ] **Set JWT_SECRET** to a strong, unique value
  ```bash
  echo JWT_SECRET=$(openssl rand -base64 32) >> server/.env
  ```
  
- [ ] **Verified `.gitignore` exists** and prevents `.env` commits
  ```bash
  git status  # Should not show .env
  ```
  
- [ ] **Did NOT commit `.env` file** to repository
  ```bash
  git log --name-status | grep ".env"  # Should be empty
  ```

## 📋 Validation & Error Handling

- [ ] **Tested invalid MongoDB ObjectId** in routes like:
  - `GET /api/rescue-requests/invalid-id` → Should return 400, not crash
  - `GET /api/ngo/not-an-id` → Should return 400
  
- [ ] **Tested email validation** on registration:
  - ✅ Valid: `user@example.com`
  - ❌ Invalid: `user@`, `@example`, `userexample`
  
- [ ] **Tested password requirements**:
  - User: minimum 6 characters
  - NGO: minimum 8 characters
  
- [ ] **Tested coordinate validation** for location updates:
  - Valid: lat: 28.7041, lng: 77.1025 (New Delhi)
  - Invalid: lat: 100, lng: 200 (out of range)
  - Invalid: lat: "abc", lng: "xyz" (non-numeric)

## 🚀 Database Connection

- [ ] **MongoDB whitelist IP address**
  - [ ] Added your computer IP to MongoDB Atlas
  - [ ] Changed from "Allow Anywhere" (for production security)
  
- [ ] **Tested connection retry logic** (if offline):
  ```bash
  # Stop MongoDB, then start server - should show:
  # "❌ MongoDB Connection Error (Attempt 1/3)"
  # "⏳ Retrying in 3 seconds..."
  # Then either connects or "⚠️ MongoDB unavailable"
  ```
  
- [ ] **Verified server continues running** even without MongoDB
  - Can call `/api/health` endpoint
  - Returns: `{ status: 'OK', message: 'Pawsitive API is running' }`

## 📝 Logging & Debugging

- [ ] **Checked console output** for:
  - ✅ Green/colored log messages (indicators working)
  - ✅ Timestamps on logs
  - ✅ Request logging shows token usage
  
- [ ] **Enabled debug logging** (development mode):
  ```bash
  NODE_ENV=development npm run dev
  ```

## ✅ Testing Critical Routes

### User Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "phone": "+91 1234567890"
  }'
```
- [ ] Returns 201 with token
- [ ] Returns 400 for invalid email
- [ ] Returns 400 for short password

### NGO Registration
```bash
curl -X POST http://localhost:5000/api/ngo/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test NGO",
    "email": "ngo@example.com",
    "phone": "+91 9876543210",
    "password": "securepass123"
  }'
```
- [ ] Returns 201 with verification pending message
- [ ] Returns 400 for password < 8 chars
- [ ] Returns 400 for invalid phone

### Rescue Request with ID Validation
```bash
# Valid ID
curl http://localhost:5000/api/rescue-requests/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer <token>"

# Invalid ID format
curl http://localhost:5000/api/rescue-requests/invalid-id \
  -H "Authorization: Bearer <token>"
```
- [ ] Valid ID returns rescue details or 404 (if not found)
- [ ] Invalid ID returns 400 Bad Request

## 📊 Environment Variables

- [ ] **All required env vars are set**:
  ```bash
  head -5 server/.env
  ```
  Should show:
  ```
  PORT=5000
  MONGO_URI=mongodb+srv://...
  JWT_SECRET=...
  NODE_ENV=development
  ```

- [ ] **No hardcoded secrets** in code:
  ```bash
  grep -r "mongodb+srv://" server/ --exclude-dir=node_modules
  # Should find nothing (only in .env)
  ```

## 🔍 Code Quality

- [ ] **No console.log in production code** (only logger.js calls)
- [ ] **All routes use proper error handling**
- [ ] **Database queries are validated** before execution
- [ ] **User input is sanitized** before storage

## 🚨 Potential Issues & Solutions

| Problem | Check |
|---------|-------|
| Port 5000 already in use | `lsof -ti:5000` or use PORT=5001 |
| .env not found | `cp server/.env.example server/.env` |
| MongoDB connection fails | Check IP whitelist in Atlas |
| Validation errors on valid data | Check coordinate ranges or email format |

## 📚 Documentation Review

- [ ] Read `SETUP_GUIDE.md` for complete setup instructions
- [ ] Read `IMPROVEMENTS_SUMMARY.md` to understand all changes
- [ ] Check `server/.env.example` for all available options

## 🎯 Final Verification

Before considering the setup complete:

- [ ] Backend starts without errors: `npm run dev` (from /server)
- [ ] Frontend starts without errors: `npm run dev` (from /client)
- [ ] Can access http://localhost:5000/api/health
- [ ] Can access http://localhost:5173 (frontend)
- [ ] Can register a new user
- [ ] Can login with created user
- [ ] Database operations work (if MongoDB available)
- [ ] Invalid inputs are rejected with proper error messages

## 🆘 Getting Help

If something is wrong:

1. **Check logs**: Look at terminal output for errors
2. **Check `.env`**: Verify all credentials are correct
3. **Check mongoDB**: Verify cluster is running and IP is whitelisted
4. **Read SETUP_GUIDE.md**: Troubleshooting section has common issues
5. **Check git**: Make sure you're on latest commits with improvements

---

**Last Updated:** April 10, 2026  
**Checklist Version:** 1.0
