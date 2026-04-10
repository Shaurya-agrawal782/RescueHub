# 🗺️ APPLICATION ACCESS GUIDE

## 🎯 Quick Links

### 🏠 Landing & Authentication
```
Landing Page       http://localhost:5173/
User Login        http://localhost:5173/login
User Register     http://localhost:5173/register
NGO Login         http://localhost:5173/ngo/login
NGO Register      http://localhost:5173/ngo/register
```

### 👤 User Features
```
Home Dashboard    http://localhost:5173/home
🆘 Live Report   http://localhost:5173/report-live
Select NGO        http://localhost:5173/rescue/:id/select-ngo
Chat NGO          http://localhost:5173/rescue/:id/chat
Track Rescue      http://localhost:5173/rescue/:id/track
My Reports        http://localhost:5173/my-reports
Settings          http://localhost:5173/settings
Notifications     http://localhost:5173/notifications
```

### 🚑 NGO Features
```
NGO Dashboard     http://localhost:5173/ngo/dashboard
NGO Profile       (Coming Soon - Phase 2)
```

### ⚙️ Admin Features
```
Admin Panel       http://localhost:5173/admin
```

---

## 🔐 Test Credentials

### Create Admin Account
```
1. Register at http://localhost:5173/register
   Name: Admin User
   Email: admin@pawsitive.com
   Password: admin123

2. Connect to MongoDB Atlas
   Go to MongoDB Atlas → pawsitive database

3. Find users collection and update:
   {
     "email": "admin@pawsitive.com",
     "role": "admin"  ← Change from "user" to "admin"
   }

4. Login at http://localhost:5173/login
5. Access admin panel at http://localhost:5173/admin
```

### Create Regular User
```
Register at: http://localhost:5173/register
Email: user@example.com
Password: password123
Name: Test User
```

### Create NGO Account
```
Register at: http://localhost:5173/ngo/register

Step 1: Organization Details
  Name: Test Rescue NGO
  Email: ngo@test.com
  Phone: +91-9000000000
  Password: password123

Step 2: Location
  Latitude: 28.6139
  Longitude: 77.2090
  Address: Delhi, India

Step 3: Service Area
  Zone Name: Main Zone
  Radius: 10km

Login at: http://localhost:5173/ngo/login
Dashboard at: http://localhost:5173/ngo/dashboard
```

---

## 📊 Complete User Walkthrough

### Session 1: Register as User (5 min)
```
1. Open http://localhost:5173/
2. Click "Get Started" or go to http://localhost:5173/register
3. Fill form:
   - Name: Your Name
   - Email: unique-email@test.com
   - Phone: +91-9xxxxxxxxx
   - Password: password123
4. Click "Register"
5. Redirected to http://localhost:5173/login
6. Login with email/password
7. Taken to http://localhost:5173/home
```

### Session 2: Report Injured Animal (10 min)
```
1. From home page, click "🆘 Live Report"
2. Click "📱 Open Camera"
3. Allow camera access when prompted
4. Capture photo or record video
   - 📷 Click "Capture Photo" button
   - OR 🎥 Click "Start Video" (record up to 60s)
5. Click "Next →"

STEP 2 - LOCATION:
1. Map loads with your current location
2. Click "📍 Current Location" to get exact GPS
3. Or click map to adjust location
4. Address auto-fills
5. Click "Next →"

STEP 3 - ANIMAL DETAILS:
1. Select Animal Type: dog/cat/cow/goat/buffalo/bird/other
2. Description: "Injured dog, brown and white"
3. Severity: Select CRITICAL/SERIOUS/MINOR
   🔴 CRITICAL - Bleeding, life-threatening
   🟠 SERIOUS - Significant injury
   🟡 MINOR - Minor injury
4. Health conditions: Check all that apply
   ☑ Injured
   ☑ Bleeding
   ☐ Unconscious
   ☐ Trapped
   ☐ Lost
5. Phone Number: Your contact number
6. Click "Review →"

STEP 4 - REVIEW & SUBMIT:
1. See summary of all info
2. Verify everything correct
3. Click "🚀 Submit Report"
4. System finds nearby NGOs
5. Redirected to NGO selection page
```

### Session 3: Select NGO (5 min)
```
After submitting report:
1. See "🆘 Select Rescue Organization"
2. Shows nearby NGOs sorted by:
   - 🟢 Online NGOs first
   - 📍 Distance (nearest first)
   - ⭐ Rating (highest first)

NGO Card Shows:
- NGO Name
- Status (Online/Offline)
- Distance in km
- Star rating (0-5)
- Phone & Email

ACTION:
1. Click "Select" on preferred NGO
2. Card highlights (green background)
3. Click "✓ Assign & Chat" button
4. Redirected to chat page
```

### Session 4: Chat with NGO (10 min)
```
Chat Page: http://localhost:5173/rescue/:id/chat

HEADER:
- NGO Name
- Status badge (online/offline)
- 📞 Call button (click to call NGO)

RESCUE STATUS BAR:
- Current status (PENDING/ACCEPTED/IN_PROGRESS/COMPLETED)
- Animal type and severity
- Distance to animal

MESSAGE AREA:
- Chat history (auto-loads)
- User messages appear on right (green)
- NGO messages appear on left (gray)
- Timestamps for each message
- Auto-refresh every 2 seconds

SEND MESSAGE:
1. Type message in input field
2. Click "➤" button or press Enter
3. Message sent to NGO
4. NGO receives and can reply
5. See their response in real-time

QUICK ACTIONS:
- 📍 Track Rescue → Goes to tracking page
- ⭐ Rate NGO (after completion)
```

### Session 5: Track Rescue Progress (ongoing)
```
Tracking Page: http://localhost:5173/rescue/:id/track

STATUS TIMELINE:
Shows visual progress:
  📝 PENDING ✓ → ASSIGNED ✓ → ACCEPTED ✓ → IN_PROGRESS → RESCUED → COMPLETED

Each status shows:
- Milestone icon
- Timestamp
- Progress indicator

RESCUE INFORMATION:
- Animal type
- Assigned NGO name
- Severity level
- Exact location

RESCUE UPDATES:
NGO can send updates:
- Text notes ("ETA 5 minutes")
- Photos from rescue scene
- Status change notifications

User sees updates in real-time (refresh every 3 seconds)

COMPLETION:
Once NGO marks COMPLETED:
- 🟢 Status shows "COMPLETED"
- "Rate NGO" button appears
- Final summary displayed
```

### Session 6: Rate NGO (after rescue)
```
After rescue is marked COMPLETED:
1. Click "⭐ Rate NGO" button
2. See rating form:
   - 5-star rating selector (click to rate)
   - Review text field
   - Compliment/Complaint options
3. Enter 1-5 stars
4. Write review comment (optional)
5. Click "Submit Rating"
6. Rating saved
7. NGO's average rating recalculated
8. View rescue in history
```

---

## 🚑 NGO Walkthrough

### NGO Session 1: Register (10 min)
```
1. Go to http://localhost:5173/ngo/register
2. Click Next through 3 steps:

STEP 1 - ORGANIZATION INFO:
- Organization Name: Your NGO Name
- Email: unique@ngo.com
- Phone: +91-9xxxxxxxxx
- Password: password123
- Confirm Password: password123
- Bio: About your organization
- Website: optional

STEP 2 - LOCATION:
- Latitude: 28.6139 (Delhi)
- Longitude: 77.2090
- Address: Your office address

STEP 3 - SERVICE AREA:
- Zone Name: Main Zone
- Center Latitude: 28.6139
- Center Longitude: 77.2090
- Service Radius: 5-10 km

3. Click "✓ Complete Registration"
4. Message: "NGO registered! Wait for admin verification"
5. Redirected to NGO Login

ADMIN VERIFICATION (Required):
- Admin must verify NGO first
- Verify at Admin Panel > NGOs tab
- Click "✓" button to verify
- Email shows status after admin approval
```

### NGO Session 2: Login (2 min)
```
1. Go to http://localhost:5173/ngo/login
2. Email: your-ngo@email.com
3. Password: your-password
4. Click "🔓 Login"
5. Redirected to NGO Dashboard
```

### NGO Session 3: Dashboard Overview (5 min)
```
NGO Dashboard: http://localhost:5173/ngo/dashboard

HEADER:
- NGO Name (Your Organization)
- Status Selector (Offline/Online/On Rescue)
- 👤 Profile button

QUICK STATS (Top Cards):
- Pending Requests: count
- Active Rescues: count
- Completed Rescues: count
- Your Rating: 0-5 stars

FILTER TABS:
- All (show all requests)
- Pending 🔔 (new requests)
- Active 🚗 (currently rescuing)
- Completed ✓ (finished)

RESCUE REQUESTS LIST:
Each card shows:
- 🐾 Animal type + Severity badge
- Status badge (PENDING/ACCEPTED/IN_PROGRESS)
- 📍 Distance from NGO
- 📞 Caller phone number
- 📝 Animal description
- Health conditions

ACTION BUTTONS:
For PENDING/ASSIGNED:
  - ✓ ACCEPT (take this rescue)
  - ✕ REJECT (decline, give reason)

For ACCEPTED/IN_PROGRESS:
  - 📋 VIEW DETAILS (full info)
  - 📸 ADD UPDATE (photos + notes)

For COMPLETED:
  - 📊 VIEW STATS (final summary)
```

### NGO Session 4: Accept Rescue (5 min)
```
1. See "Pending 🔔" tab with incoming requests
2. Find a rescue request
3. Review Animal Type, Distance, Severity
4. Click "✓ ACCEPT" button
5. Alert: "Rescue accepted!" ✓
6. Status changes to "ACCEPTED"
7. Chat interface becomes available
8. User can now chat with you
9. You can send status updates

STATUS PROGRESSION:
- Click "📋 View Details" to see full info
- Click "📸 Add Update" to:
  - Take photos of rescue
  - Add notes ("On the way")
  - Mark as IN_PROGRESS when starting
  - Mark as COMPLETED when done
```

### NGO Session 5: Save & Complete Rescue (ongoing)
```
During Active Rescue:

UPDATE STATUS:
1. Click "📸 Add Update"
2. Options:
   - Take new photo/video
   - Add notes: "Arrived at location"
   - Select status: IN_PROGRESS → COMPLETED
   - Add rescue details

UPDATE FREQUENCY:
- Send frequent updates to user
- 📍 Share location
- 🕐 Provide ETA
- 📸 Share rescue photos

MARK COMPLETE:
1. Animal safely rescued
2. Click "📸 Add Update"
3. Select status: "COMPLETED"
4. Add final photos
5. Add completion notes
6. Submit

AFTER COMPLETION:
- User can now rate you
- Rating appears in your profile
- Average rating recalculated
- Statistics updated
```

---

## ⚙️ Admin Panel Walkthrough

### Admin Session 1: Login (2 min)
```
1. Go to http://localhost:5173/login
2. Email: admin@pawsitive.com (or admin user email)
3. Password: admin123 (or admin user password)
4. Click "Login"
5. Redirected to Admin Panel
```

### Admin Session 2: Dashboard Stats (2 min)
```
Admin Panel: http://localhost:5173/admin

STATS CARDS:
- 🏢 NGOs: Total + Verified count
- 🆘 Rescues: Total + Completed count
- 👥 Users: Total active users
- ⭐ Average Rating: Platform average

FILTER TABS:
- 🏢 NGOs tab
- 🆘 Rescues tab
- 📊 Analytics tab
```

### Admin Session 3: NGO Management (5 min)
```
NGOs TAB - see all registered NGOs

COLUMNS:
- Name (NGO name)
- Email (contact)
- Phone (phone number)
- Status (online/offline/on_rescue)
- Verified (✓ Verified or ⏳ Pending)
- Rescues (total completed)
- Rating (average rating)
- Actions (verify/deactivate buttons)

ACTIONS:
If NGO not verified (showing "⏳ Pending"):
  - Click "✓" button to VERIFY

To deactivate NGO:
  - Click "✕" button to DEACTIVATE

FILTER:
- All NGOs (default)
- Verified Only
- Pending Verification

VIEW STATS:
- Each NGO shows: rescues, rating
- Can see performance metrics
```

### Admin Session 4: Rescue Monitoring (5 min)
```
RESCUES TAB - see all rescue requests

COLUMNS:
- Animal (type of animal rescued)
- Severity (CRITICAL/SERIOUS/MINOR)
- Reporter (user name + email)
- Assigned NGO (NGO name if assigned)
- Status (PENDING/ASSIGNED/ACCEPTED/IN_PROGRESS/COMPLETED)
- Created (date submitted)
- Location (address)

FILTER:
- All Rescues (default)
- PENDING (not assigned)
- ACCEPTED (NGO accepted)
- IN_PROGRESS (rescue active)
- COMPLETED (finished)

USE CASES:
- Monitor active rescues
- Check completion rate
- Verify assignments
- Track problem areas
```

### Admin Session 5: View Analytics (5 min)
```
ANALYTICS TAB - see platform metrics

RESCUE STATISTICS:
- Total Requests count
- Completed Rescues count
- In Progress count
- Pending count

NGO PERFORMANCE:
- Active NGOs count
- Online Now count
- Average Rating
- Total Rescues (platform-wide)

SEVERITY DISTRIBUTION:
- 🔴 CRITICAL rescues
- 🟠 SERIOUS rescues
- 🟡 MINOR rescues

USE CASES:
- Track system health
- Monitor NGO performance
- Identify peak hours
- Measure success rate
```

---

## 🔌 API Testing (Advanced)

### Test User Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+91-9000000000",
    "password": "password123"
  }'
```

### Test User Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Create Rescue Request
```bash
curl -X POST http://localhost:5000/api/rescue-requests \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "animalType": "dog",
    "healthSeverity": "CRITICAL",
    "reporterPhone": "+91-9000000000",
    "reporterLocation": {
      "lat": 28.6139,
      "lng": 77.2090,
      "address": "Delhi"
    }
  }'
```

### Check Health
```bash
curl http://localhost:5000/api/health
# Response: {"status":"OK","message":"Pawsitive API is running"}
```

---

## 🎯 Recommended Testing Flow

```
Day 1: Setup & Access
├─ Start backend/frontend
├─ Create test user account
├─ Create test NGO account
└─ Create admin account (modify role in DB)

Day 2: User Features
├─ Register user
├─ Login as user
├─ Report injured animal (Live Report)
├─ Select NGO
├─ Chat with NGO
├─ Track rescue
└─ Rate NGO

Day 3: NGO Features
├─ Login as NGO
├─ View dashboard
├─ Accept rescue request
├─ Chat with user
├─ Send rescue updates
└─ Mark rescue complete

Day 4: Admin Features
├─ Login as admin
├─ Verify NGO registration
├─ Monitor rescues
├─ View analytics
├─ Check NGO performance
└─ Monitor platform health
```

---

## ✅ Verification Checklist

```
✅ [ ] Backend running on port 5000
✅ [ ] Frontend running on port 5173
✅ [ ] Can access http://localhost:5173/
✅ [ ] Can register user
✅ [ ] Can login as user
✅ [ ] Can access home page
✅ [ ] Can click "🆘 Live Report"
✅ [ ] Camera permission works
✅ [ ] Can capture photo/video
✅ [ ] Map loads and shows location
✅ [ ] Can submit report
✅ [ ] See NGO selection page
✅ [ ] Can select NGO
✅ [ ] Chat interface loads
✅ [ ] Can send messages
✅ [ ] Can access admin panel
✅ [ ] Can see NGO list
✅ [ ] All pages load without errors
```

---

## 🐛 Troubleshooting Access Issues

### Page Not Loading
```
1. Check browser console (F12)
2. Check server output (terminal)
3. Verify ports: 5000 (backend), 5173 (frontend)
4. Refresh page (Ctrl+F5)
```

### Authorization/403 Error
```
1. Login again and get new token
2. Check if JWT token expired
3. Verify role matches page requirement
4. Check localStorage for token
```

### Camera Not Working
```
1. Check browser permissions
2. Refresh page
3. Check console for errors
4. Try different browser
5. Check camera hardware
```

### API Endpoints Not Responding
```
1. Check MongoDB connection
2. Check .env file configuration
3. Verify backend is running
4. Check firewall/network
```

---

**Happy testing! 🎉 Enjoy your Pawsitive animal rescue platform!**
