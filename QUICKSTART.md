# 🚀 QUICKSTART Guide - Pawsitive Animal Rescue Platform

## 🎯 System Overview

**Pawsitive** is a complete animal rescue coordination platform with:
- 👤 **User Panel** - Report injured animals with live photos/videos
- 🚑 **NGO Panel** - Manage rescue operations
- ⚙️ **Admin Panel** - Oversee the entire platform

---

## ⚡ Quick Setup (2 minutes)

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Modern browser with camera access

### 1. Update Environment Variables

**File:** `server/.env`
```
PORT=5000
MONGO_URI=mongodb+srv://shauryagrawq_db_user:Hy8UvdomKTuT9Gf8@cluster0.nyanm1s.mongodb.net/pawsitive?retryWrites=true&w=majority
JWT_SECRET=pawsitive_super_secret_key_2024
NODE_ENV=development
```

### 2. Start Backend
```bash
cd server
npm install
node index.js
# ✅ Backend running on http://localhost:5000
```

### 3. Start Frontend
```bash
cd client
npm install
npm run dev
# ✅ Frontend running on http://localhost:5173
```

### 4. Open Application
```
http://localhost:5173
```

---

## 👤 USER FLOW (Report Injured Animal)

### Step 1: Register/Login
```
📍 http://localhost:5173/register
or
📍 http://localhost:5173/login

Demo User:
- Email: user@example.com
- Password: password123
```

### Step 2: Click "🆘 Live Report" on Dashboard
```
1. Home → "🆘 Live Report" button
2. Grant camera permission when prompted
```

### Step 3: 4-Step Wizard
```
Step 1️⃣  MEDIA CAPTURE
├── 📷 Capture Photo from camera
├── 🎥 Record Video (up to 60s)
├── 🔄 Switch camera (front/rear)
└── ✓ Confirm media

Step 2️⃣  LOCATION
├── 📍 Current location auto-detected
├── 🗺️  Click map to adjust location
└── ✓ Address auto-filled

Step 3️⃣  ANIMAL DETAILS
├── 🐾 Select animal type
├── 🔴🟠🟡 Choose severity (CRITICAL/SERIOUS/MINOR)
├── ☑️  Select health conditions
└── 📞 Enter your phone number

Step 4️⃣  REVIEW & SUBMIT
└── ✓ Submit Report
```

### Step 4: Select NGO
```
SEE NEARBY NGOs:
├── 🟢 Online NGOs appear first
├── 📍 Sorted by distance
└── ⭐ Ranked by rating

ACTION:
├── ✓ Select best NGO
└── 💬 Assign & Chat
```

### Step 5: Chat & Track
```
CHAT PAGE (/rescue/:id/chat):
├── 💬 Send messages to NGO
├── 📞 Call NGO directly
└── 📍 Track progress

TRACKING PAGE (/rescue/:id/track):
├── 📊 Live status timeline
├── 🚗 NGO arrival updates
└── 📸 Rescue photos/videos
```

### Step 6: Rate NGO
```
AFTER RESCUE COMPLETED:
├── ⭐ Rate 1-5 stars
├── ✍️  Write review
└── 📤 Submit feedback
```

---

## 🚑 NGO FLOW (Manage Rescues)

### Access NGO Panel
```
📍 http://localhost:5173/ngo/login

For Testing (Create first):
⚙️ Admin Login → Verify NGO
OR
📍 http://localhost:5173/ngo/register
```

### Dashboard Features
```
NGO DASHBOARD (/ngo/dashboard):

📊 QUICK STATS:
├── Pending Requests count
├── Active Rescues count
├── Completed Rescues count
└── Your Rating

🔔 NEARBY REQUESTS:
├── 🔴 CRITICAL rescues highlighted
├── 🟠 SERIOUS animal conditions
├── 📍 Distance to animal
├── 📞 Reporter contact info

⚡ ACTIONS:
├── ✓ ACCEPT rescue
├── ✕ REJECT with reason
├── 📋 VIEW details
└── 📸 ADD update
```

### Accept & Manage Rescue
```
1. See nearby requests on dashboard
2. Click "✓ ACCEPT" to take rescue
3. Chat with user in real-time
4. Click "📋 View Details" for full animal info
5. Click "📸 Add Update" with photos
6. Click "Mark Complete" when done
7. Receive user rating
```

---

## ⚙️ ADMIN PANEL

### Access Login
```
📍 http://localhost:5173/login

Admin Account (Create first):
- Email: admin@pawsitive.com
- Password: admin123
- Role: admin

OR Use any user and change role in MongoDB
```

### Admin Features
```
ADMIN PANEL (/admin):

📊 DASHBOARD STATS:
├── 🏢 Total NGOs with verification status
├── 🆘 Total rescues with completion status
├── 👥 Total active users
└── ⭐ Average platform rating

🏢 NGO MANAGEMENT:
├── ✅ View all registered NGOs
├── ✓ VERIFY pending NGOs
├── ✕ DEACTIVATE NGOs
└── 📊 View NGO statistics (rescues, ratings)

🆘 RESCUE MONITORING:
├── 📋 See all rescue requests
├── 🔴 Filter by severity (CRITICAL/SERIOUS/MINOR)
├── 📍 View animal locations
├── 👤 See reporter info
└── 🏥 See assigned NGO

📊 ANALYTICS:
├── Rescue completion rate
├── NGO performance metrics
├── Severity distribution
└── Response time analysis
```

---

## 🗄️ Database Structure (MongoDB Atlas)

### Collections Created
```
1. users
   ├── name, email, phone
   ├── password (hashed)
   ├── role: admin/user
   └── timestamps

2. ngos
   ├── name, email, phone
   ├── status: online/offline/on_rescue
   ├── averageRating, totalRescues
   ├── location, serviceZones
   └── verified: boolean

3. rescuerequests
   ├── reportedBy (ref: user)
   ├── animalType, healthSeverity
   ├── photoUrls, videoUrls
   ├── reporterLocation
   ├── status: PENDING/ASSIGNED/ACCEPTED/IN_PROGRESS/COMPLETED
   ├── assignedNGO (ref: ngo)
   ├── messages (embedded)
   ├── rescueUpdates (array)
   └── rating (embedded)

4. messages
   ├── rescueRequestId
   ├── sender: user/ngo
   ├── content, mediaUrls
   └── read: boolean

5. animals
└── For adoption system

6. reports
└── Legacy (replaced by rescuerequests)
```

---

## 🧪 Testing Scenarios

### Scenario 1: Complete User Rescue Report
```
1. User registers and logs in
2. Clicks "🆘 Live Report"
3. Captures photo/video with camera
4. Pins location on map
5. Selects animal type and severity
6. Submits report
7. Sees nearby NGOs ranked by distance
8. Selects an NGO
9. Started chat with NGO
10. Sees rescue tracking page
11. Rates NGO after completion
```

### Scenario 2: NGO Manages Rescue
```
1. NGO registers (then admin verifies)
2. NGO logs in to dashboard
3. Sees nearby rescue requests
4. Clicks "✓ ACCEPT" on a rescue
5. Chats with user reporting animal
6. Uploads rescue updates with photos
7. Marks rescue as complete
8. Receives user rating
```

### Scenario 3: Admin Oversight
```
1. Admin logs in
2. Views all NGOs and their stats
3. Verifies pending NGO registrations
4. Monitors all active rescues
5. Views analytics and performance metrics
6. Can deactivate non-performing NGOs
```

---

## 📱 Key Features Demo

### Feature 1: Live Camera Capture
```bash
curl -X GET http://localhost:5173/report-live

✅ Supports:
  - Photo capture (JPEG)
  - Video recording (WebM, up to 60s)
  - Front & rear camera switching
  - Mobile & desktop
```

### Feature 2: Smart NGO Routing
```javascript
// Example Algorithm
function getNearbyNGOs(userLat, userLng) {
  // 1. Get all NGOs
  // 2. Calculate distance using Haversine formula
  // 3. Filter by service zones
  // 4. Sort by: online status > distance > rating
  // 5. Return top 10 nearest
}

Result: [
  { name: "NGO A", distance: 2.5km, rating: 4.8, status: "online" },
  { name: "NGO B", distance: 5.1km, rating: 4.5, status: "online" },
  { name: "NGO C", distance: 8.3km, rating: 4.2, status: "offline" }
]
```

### Feature 3: Real-time Messaging
```
User sends message → Backend saves → NGO polls every 2s
✅ No WebSocket required initially
✅ Works on all browsers
🔄 Can upgrade to WebSocket later
```

### Feature 4: Rescue Tracking
```
PENDING
  ↓
ASSIGNED (NGO selected)
  ↓
ACCEPTED (NGO accepts)
  ↓
IN_PROGRESS (NGO starts rescue)
  ↓
RESCUED (Animal found)
  ↓
COMPLETED (Safely rescued)
```

---

## 🔧 API Endpoints Reference

### User Authentication
```
POST   /api/auth/register      - Create user account
POST   /api/auth/login         - Login user
```

### NGO Management
```
POST   /api/ngo/register       - Register NGO
POST   /api/ngo/login          - Login NGO
GET    /api/ngo/me             - Current NGO profile
PUT    /api/ngo/me/status      - Update status (online/offline/on_rescue)
PUT    /api/ngo/me/location    - Update location
```

### Rescue Requests
```
POST   /api/rescue-requests                - Create report
GET    /api/rescue-requests                - Get user's reports
GET    /api/rescue-requests/ngo/nearby     - Get nearby for NGO
POST   /api/rescue-requests/:id/assign     - Assign to NGO
POST   /api/rescue-requests/:id/accept     - NGO accepts
PUT    /api/rescue-requests/:id/status     - Update status
```

### Messaging
```
POST   /api/rescue-requests/:id/messages   - Send message
GET    /api/rescue-requests/:id/messages   - Get chat history
```

---

## 📊 What's Working ✅

- ✅ User registration and authentication
- ✅ Live photo/video capture
- ✅ Geolocation mapping
- ✅ Intelligent NGO routing (distance-based)
- ✅ NGO registration
- ✅ Rescue request creation
- ✅ In-app messaging
- ✅ Message history
- ✅ Rescue status tracking
- ✅ Admin dashboard
- ✅ MongoDB Atlas connection
- ✅ JWT authentication
- ✅ 24/7 local database

---

## 🚀 Next Phase Features (Optional)

1. **Push Notifications** - Notify NGOs instantly
2. **WebSocket Real-time** - Replace polling with live updates
3. **NGO Profile Pages** - Service zones, stats, reviews
4. **Rating System** - Complete user review interface
5. **SMS Fallback** - Contact NGO via SMS
6. **Image Upload** - Cloud storage for photos/videos
7. **Analytics Dashboard** - Detailed charts and metrics
8. **Mobile App** - React Native version
9. **SMS/Email Alerts** - Notify users of updates
10. **AI Analysis** - Auto-detect animal type from photos

---

## 🐞 Troubleshooting

### Camera Permission Denied
```
❌ "Camera not available"
✅ Solution:
   1. Check browser camera permissions
   2. https://www.google.com/chrome is required
   3. Grant camera access when prompted
```

### MongoDB Connection Failed
```
❌ "Cannot connect to database"
✅ Solution:
   1. Check .env file has correct MONGO_URI
   2. Verify IP whitelist in MongoDB Atlas
   3. Check network connectivity
```

### Messages Not Appearing
```
❌ "Chat not updating"
✅ Solution:
   1. Check browser console for errors
   2. Verify both user and NGO have correct IDs
   3. Messages poll every 2 seconds
```

### NGO Not Showing on List
```
❌ "No NGOs found"
✅ Solution:
   1. Create NGO account
   2. Admin must verify NGO
   3. NGO must set location/status
```

---

## 📞 Support

For issues or questions:
1. Check browser console (F12)
2. Check server logs (terminal output)
3. Verify database connection
4. Check .env credentials

---

## 📈 Metrics Tracked

```
User Metrics:
- Reports submitted
- Rescues completed
- Avg NGO rating given
- Response time

NGO Metrics:
- Rescues accepted/rejected
- Completion rate
- Avg rating received
- Response time
- Active/online duration

Platform Metrics:
- Total users, NGOs, rescues
- Completion rate %
- Avg severity distribution
- Peak request hours
```

---

## 🎓 Learning Resources

- **Haversine Formula** - Distance calculation
- **Geospatial Queries** - MongoDB location filtering
- **WebRTC APIs** - Browser camera access
- **JWT Tokens** - Stateless authentication
- **React Hooks** - State management

---

**🐾 Making a difference, one rescue at a time!**

Last Updated: April 9, 2026
