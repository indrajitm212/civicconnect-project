# Firebase Configuration - Quick Start Guide

## Follow these steps to configure Firebase:

### Step 1: Go to Firebase Console
1. Open your browser and go to: https://console.firebase.google.com/
2. Sign in with your Google account
3. Click "Add project" or "Create a project"

### Step 2: Create Firebase Project
1. **Project Name**: Enter "civic-connect" (or any name you prefer)
2. Click "Continue"
3. **Google Analytics**: You can disable it for now (optional)
4. Click "Create project"
5. Wait for the project to be created
6. Click "Continue"

### Step 3: Register Web App
1. In your Firebase project dashboard, click the **Web icon** (`</>`)
2. **App nickname**: Enter "CivicConnect Web"
3. **DON'T check** "Also set up Firebase Hosting"
4. Click "Register app"

### Step 4: Copy Firebase Configuration
You'll see a `firebaseConfig` object. Copy the values:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",           // Copy this
  authDomain: "your-project.firebaseapp.com",  // Copy this
  projectId: "your-project",    // Copy this
  storageBucket: "your-project.appspot.com",   // Copy this
  messagingSenderId: "123456789",  // Copy this
  appId: "1:123:web:abc..."     // Copy this
};
```

### Step 5: Update .env File
Open the `.env` file in your project root and paste your values:

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123:web:abc...
```

### Step 6: Enable Authentication
1. In Firebase Console, go to **Build > Authentication**
2. Click "Get started"
3. Click on "Email/Password"
4. Toggle **Enable**
5. Click "Save"

### Step 7: Create Firestore Database
1. Go to **Build > Firestore Database**
2. Click "Create database"
3. Select **Start in test mode**
4. Choose a location (e.g., us-central1)
5. Click "Enable"

### Step 8: Set Up Cloud Storage
1. Go to **Build > Storage**
2. Click "Get started"
3. Select **Start in test mode**
4. Choose same location as Firestore
5. Click "Done"

### Step 9: Deploy Security Rules
After setting up, we need to deploy security rules. Run:

```bash
firebase login
firebase init
firebase deploy --only firestore:rules,storage:rules
```

### Step 10: Restart Your App
After updating `.env`, restart the development server:

```bash
# Press Ctrl+C in the terminal running the server
# Then run:
npm run dev
```

---

## Quick Test

After configuration, test your setup:

1. Go to http://localhost:8081/register
2. Create a new account
3. Check Firebase Console > Authentication to see the new user
4. Check Firestore Database to see the user document

---

## Need Help?

See the complete guide in `FIREBASE_SETUP.md` for more details!
