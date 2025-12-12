# CivicConnect - Test Accounts & Seeding Instructions

## 🚀 Quick Setup

### Option 1: ONE-CLICK Complete Workflow (Recommended)
1. Go to `http://localhost:8081/test`
2. Click **"🚀 Complete Workflow: Delete → Create 100 → Review 75"** (purple gradient button)
3. Wait for all 3 steps to complete automatically

This will:
- 🗑️ Delete all existing posts
- 📝 Create 100 new posts (20 per user)
- 🔍 Review 75 posts as authority (assign teams & update status)

**Final Result:**
- Total Issues: 100
- Pending: 25
- In Progress: ~52-53
- Resolved: ~22-23

**Verification:** Total should equal Pending + In Progress + Resolved = 100

### Option 2: Manual Step-by-Step

#### Step 1: Seed the Database
1. Go to `http://localhost:8081/test`
2. Click **"Seed Database (Users & Data)"** button
3. Wait for success message (this creates users and 100 reports automatically)

This will create:
- ✅ 5 Community Members
- ✅ 1 Authority User
- ✅ 100 Reports (20 per community member)

#### Step 2: Review Posts as Authority
1. Click **"Review 75 Posts (Authority)"** button
2. This will:
   - Assign random teams to 75 posts
   - Update status: ~70% to "in-progress", ~30% to "resolved"
   - Leave remaining 25 posts as "pending"

#### Step 3: Delete All Posts (If Needed)
1. Click **"Delete All Posts"** button
2. Confirm deletion
3. All reports will be removed from database

#### Step 4: Create Additional Posts (Optional)
1. Click **"Create 50 Posts"** (10 per user) or **"Create 100 Posts"** (20 per user)
2. Reports will be created for existing community members

---

## 👥 Test Accounts

### Community Members (Citizens)

#### 1. John Doe
- **Email:** `john.doe@example.com`
- **Password:** `password123`
- **Address:** 123 Main Street, Downtown
- **Phone:** +1 (555) 0101

#### 2. Sarah Smith
- **Email:** `sarah.smith@example.com`
- **Password:** `password123`
- **Address:** 456 Oak Avenue, Riverside
- **Phone:** +1 (555) 0102

#### 3. Mike Johnson
- **Email:** `mike.johnson@example.com`
- **Password:** `password123`
- **Address:** 789 Elm Street, West Side
- **Phone:** +1 (555) 0103

#### 4. Emily Brown
- **Email:** `emily.brown@example.com`
- **Password:** `password123`
- **Address:** 321 Pine Road, East District
- **Phone:** +1 (555) 0104

#### 5. David Wilson
- **Email:** `david.wilson@example.com`
- **Password:** `password123`
- **Address:** 654 Maple Drive, North End
- **Phone:** +1 (555) 0105

### Authority User

#### City Authority Admin
- **Email:** `authority@cityauth.gov`
- **Password:** `authority123`
- **Department:** Public Works
- **Employee ID:** AUTH-001
- **Phone:** +1 (555) 9999

---

## 📝 Creating 50 Reports

### Manual Method:
1. Log in as each community member (5 accounts)
2. Create 10 reports per member using the "Report Issue" button
3. Use varied categories: Potholes, Street Lights, Garbage Collection, Water Supply, etc.
4. Use different locations and priorities

### Categories Available:
- Potholes
- Street Lights
- Garbage Collection
- Water Supply
- Road Damage
- Public Safety
- Noise Complaint
- Illegal Parking
- Traffic Signal
- Drainage Issue

---

## 🏛️ Testing Authority Features

### Log in as Authority
1. Go to home page
2. Select **"City Authority"** login
3. Use: `authority@cityauth.gov` / `authority123`

### Authority Actions to Test:

#### 1. View All Reports
- See reports from all community members
- Filter by status, priority, category

#### 2. Assign Teams
- Select a report
- Click "Assign Team"
- Choose from 10 available teams:
  - Public Works Maintenance
  - Water & Sanitation Unit
  - Street Lighting Division
  - Traffic Management Team
  - Public Transit Operations
  - Community Safety Patrol
  - Fire & Rescue Services
  - Parks & Recreation Team
  - Waste Management Unit
  - Building & Housing Inspection

#### 3. Update Report Status
- Change status: Pending → In Progress → Resolved
- Add notes for status updates

#### 4. View Analytics
- See total reports
- Resolution rates
- Category breakdown
- Team performance

---

## 👍 Testing Community Features

### Log in as Community Member
Use any of the 5 member accounts above

### Community Actions to Test:

#### 1. Create Reports
- Report civic issues
- Add descriptions and locations
- Set priority levels

#### 2. Like Reports
- View public feed
- Like other community members' reports
- See like count update

#### 3. Comment on Reports (if implemented)
- Add comments to reports
- View comment threads

#### 4. Share Reports (if implemented)
- Share reports with others
- Track share count

#### 5. View Notifications
- Receive notification when team is assigned
- Receive notification when report is resolved
- Get 10 bonus community points when resolved

#### 6. Track Reports
- View your submitted reports
- See status updates
- Check assigned teams

---

## 🧪 Testing Workflow

### Complete Testing Sequence:

1. **Seed Database** (`/test` page)
   - Create 5 community members
   - Create 1 authority user
   - Create 10 teams

2. **Create Reports** (as community members)
   - Log in as each member
   - Create 10 reports per member
   - Use varied data (50 total reports)

3. **Authority Review** (as authority user)
   - View all 50 reports
   - Filter and sort reports
   - Assign teams to reports

4. **Test Interactions** (as community members)
   - Like other members' reports
   - View public feed
   - Check notifications

5. **Resolve Reports** (as authority user)
   - Mark reports as "In Progress"
   - Update to "Resolved"
   - Add resolution notes

6. **Check Notifications** (as community members)
   - See team assignment notifications
   - See resolution notifications
   - Verify community points earned

7. **View Analytics** (as authority user)
   - Check total reports
   - View resolution rates
   - See team performance
   - Category breakdown

---

## 🎯 Expected Results

After complete testing:
- ✅ 5 active community members
- ✅ 1 active authority user
- ✅ 50 submitted reports
- ✅ Multiple team assignments
- ✅ Various report statuses (pending, progress, resolved)
- ✅ Likes and interactions on reports
- ✅ Notifications for all users
- ✅ Community points awarded
- ✅ Analytics showing real data

---

## ⚠️ Notes

- All passwords are `password123` for community members
- Authority password is `authority123`
- Logout between account switches
- Clear browser cache if issues occur
- Check browser console for any errors
- Ensure Firestore indexes are created
- Deploy Firestore rules before testing

---

## 🔧 Troubleshooting

### "Missing permissions" error
- Deploy Firestore rules: `firebase deploy --only firestore:rules`
- Or update manually in Firebase Console

### "Index required" error
- Click the link in error message to create index
- Or deploy indexes: `firebase deploy --only firestore:indexes`

### Reports not showing
- Check if user is logged in
- Verify report creation in Firebase Console
- Check browser console for errors

### Notifications not appearing
- Ensure Firestore indexes are created
- Check notification creation in console logs
- Verify user is logged in with correct account

---

## 📱 Quick Reference

**Test Page:** `http://localhost:8081/test`

**Community Login:** 
- Home → Community Member → Use any member email above

**Authority Login:** 
- Home → City Authority → `authority@cityauth.gov`

**Common Password:** `password123` (members) / `authority123` (authority)

---

Enjoy testing CivicConnect! 🎉
