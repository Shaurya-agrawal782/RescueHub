# 🚨 RescueHub - Setup & Quick Start Guide

> Last updated: 2026-04-10

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB)
- Git

### Installation

#### 1. Clone and Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

#### 2. Configure Environment Variables

```bash
# In /server directory, copy the example and configure:
cp .env.example .env
```

Then edit `.env` with your credentials:
```env
PORT=5000
MONGO_URI=mongodb+srv://your_username:your_password@cluster.mongodb.net/pawsitive?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

**⚠️ SECURITY:** Never commit `.env` files. Use `.env.example` for templates only.

#### 3. MongoDB Setup

1. Create a MongoDB Atlas account at [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Create a cluster
3. Add your IP address to the IP whitelist:
   - Go to Network Access
   - Click "Add IP Address"
   - Choose "Allow Access from Anywhere" (for development) or add your specific IP
4. Copy the connection string and add to `.env`

#### 4. Start the Application

```bash
# Terminal 1: Start Backend Server (from /server directory)
npm run dev

# Terminal 2: Start Frontend Dev Server (from /client directory)
npm run dev
```

- Backend runs on: `http://localhost:5000`
- Frontend runs on: `http://localhost:5173`

## Recent Improvements (April 10, 2026)

### 🔒 Security Enhancements

1. **Created `.gitignore`** - Prevents accidental commits of:
   - `.env` files with credentials
   - `node_modules/`
   - Build artifacts
   - System files (`.DS_Store`, `.vscode/`)

2. **Input Validation Middleware** (`server/middleware/validation.js`)
   - Email format validation
   - Phone number validation
   - Coordinate validation (lat/lng)
   - MongoDB ObjectId validation
   - String sanitization to prevent XSS

3. **Improved Authentication**
   - Added stricter password requirements (min 6 chars for users, 8 for NGOs)
   - Better error messages for invalid inputs
   - Email format validation before signup

### 🚀 Reliability Improvements

1. **Resilient Database Connection** (`server/config/db.js`)
   - Retry logic with exponential backoff
   - Server no longer crashes if MongoDB is unavailable
   - Better error messages for debugging
   - Graceful degradation

2. **Bug Fixes**
   - Fixed variable shadowing bug in rescue-requests.js (line 154)
   - NGO location route now validates coordinates
   - All ID parameters validated before database queries

3. **Logging Utility** (`server/utils/logger.js`)
   - Centralized logging with color-coded output
   - Development/production aware debugging
   - Consistent log formatting

### 📋 API Validation

All main API routes now include:
- **Request parameter validation** (ObjectId checks)
- **Input type checking** (strings, numbers, arrays)
- **Length limits** to prevent abuse
- **Consistent error responses**

Routes improved:
- `/api/auth/*` - Registration/login validation
- `/api/ngo/*` - NGO registration and profile updates
- `/api/rescue-requests/*` - All CRUD operations

## Project Structure

```
d:/projects/sih project/
├── server/                    # Express backend
│   ├── config/               # Database and configuration
│   ├── middleware/           # Auth, validation middleware
│   ├── models/               # MongoDB schemas
│   ├── routes/               # API endpoints
│   ├── utils/                # Helper functions (geolocation, logger)
│   ├── .env.example          # Environment template
│   └── index.js              # Server entry point
├── client/                    # React frontend
│   ├── src/
│   │   ├── api/              # Axios configuration
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── context/          # React context
│   │   └── App.jsx           # Main app file
│   └── package.json
├── .gitignore               # Git ignore rules (NEW)
└── README.md                # Main documentation
```

## API Endpoints

### User Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### NGO Management
- `POST /api/ngo/register` - Register NGO
- `POST /api/ngo/login` - NGO login
- `GET /api/ngo` - List all verified NGOs
- `GET /api/ngo/:id` - Get specific NGO
- `PUT /api/ngo/me/location` - Update NGO location
- `PUT /api/ngo/me/status` - Update availability status

### Rescue Requests
- `POST /api/rescue-requests` - Create rescue request (with media)
- `GET /api/rescue-requests` - List user's requests
- `GET /api/rescue-requests/:id` - Get rescue details
- `POST /api/rescue-requests/:id/assign` - Assign to NGO
- `POST /api/rescue-requests/:id/accept` - NGO accepts request
- `POST /api/rescue-requests/:id/rate` - Rate rescue after completion

### Messaging
- `POST /api/rescue-requests/:id/messages` - Send message
- `GET /api/rescue-requests/:id/messages` - Get conversation

## Troubleshooting

### MongoDB Connection Error
```
MongoDB Connection Error: Could not connect to any servers
```

**Solution:**
1. Check `.env` has correct `MONGO_URI`
2. Add your IP to MongoDB Atlas IP whitelist
3. Verify MongoDB credentials are correct
4. Check internet connectivity

### Port Already in Use
```bash
# Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or use different port
PORT=5001 npm run dev
```

### Missing Dependencies
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Development Tips

### API Testing
Use Postman or similar tool with:
```
Base URL: http://localhost:5000/api
Authorization: Bearer <your_jwt_token>
```

### Frontend Debugging
- Check browser console for errors
- Use React DevTools extension
- Check `/api/health` endpoint to verify backend is running

### Logs
- Backend logs appear in terminal running `npm run dev`
- Frontend logs appear in browser console (F12)

## Performance Optimization (Recommended)

1. **Enable Compression** - Add to server:
   ```javascript
   app.use(compression());
   ```

2. **Implement Caching** - Cache NGO queries:
   ```javascript
   app.use(cache('5 minutes'));
   ```

3. **Add Rate Limiting** - Prevent abuse:
   ```javascript
   app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
   ```

## Next Steps

### Phase 2 Features
- [ ] Real-time notifications (Socket.io)
- [ ] Push notifications (Web Workers)
- [ ] Image upload to cloud storage (AWS S3/Cloudinary)
- [ ] Admin dashboard for NGO verification
- [ ] Analytics and reporting

### Testing
- [ ] Unit tests for backend routes
- [ ] Integration tests for database operations
- [ ] E2E tests for critical user flows
- [ ] Load testing for scalability

### Deployment
- [ ] Deploy backend to Heroku/Railway
- [ ] Deploy frontend to Vercel/Netlify
- [ ] Set up CI/CD pipeline with GitHub Actions
- [ ] Configure environment-specific configurations

## Contributing

When making changes:
1. Create a new branch
2. Follow the existing code style
3. Add input validation for new endpoints
4. Test thoroughly before committing
5. Never commit `.env` files

## Support

For issues or questions:
1. Check this guide's Troubleshooting section
2. Review existing issues on GitHub
3. Create a detailed bug report with:
   - Steps to reproduce
   - Error messages/screenshots
   - System information
   - Expected vs actual behavior
