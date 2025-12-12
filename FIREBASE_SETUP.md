# Firebase Setup Guide

This guide will help you set up Firebase for your application.

## Prerequisites

- A Google account
- Node.js and npm installed

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or "Create a project"
3. Enter your project name (e.g., "civic-connect")
4. Accept the Firebase terms
5. Enable or disable Google Analytics (optional)
6. Click "Create project"

## Step 2: Register Your Web App

1. In your Firebase project, click the **Web icon** (`</>`) to add a web app
2. Register your app with a nickname (e.g., "CivicConnect Web")
3. Don't check "Set up Firebase Hosting" for now
4. Click "Register app"
5. Copy the Firebase configuration object

## Step 3: Configure Environment Variables

1. Open the `.env` file in your project root
2. Fill in your Firebase configuration values:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## Step 4: Enable Authentication

1. In Firebase Console, go to **Build > Authentication**
2. Click "Get started"
3. Enable **Email/Password** authentication:
   - Click on "Email/Password"
   - Toggle "Enable"
   - Click "Save"

## Step 5: Create Firestore Database

1. In Firebase Console, go to **Build > Firestore Database**
2. Click "Create database"
3. Choose **Start in test mode** (for development)
4. Select a Cloud Firestore location (choose closest to your users)
5. Click "Enable"

## Step 6: Set Up Security Rules

### Firestore Rules

1. In Firestore Database, go to the **Rules** tab
2. Copy the contents from `firestore.rules` in your project
3. Paste it into the Firebase console
4. Click "Publish"

### Storage Rules

1. In Firebase Console, go to **Build > Storage**
2. Click "Get started"
3. Choose **Start in test mode**
4. Select a location
5. Go to the **Rules** tab
6. Copy the contents from `storage.rules` in your project
7. Paste it into the Firebase console
8. Click "Publish"

## Step 7: Deploy Firestore Indexes

You can deploy indexes using Firebase CLI:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init

# Deploy indexes
firebase deploy --only firestore:indexes
```

## Step 8: Test Your Setup

1. Restart your development server:
   ```bash
   npm run dev
   ```

2. Go to the Register page and create a new account
3. Check Firebase Console > Authentication to see the new user
4. Check Firestore Database to see the user document

## Database Collections Structure

### Users Collection (`users`)
```javascript
{
  uid: string,
  email: string,
  username: string,
  displayName: string,
  bio: string,
  profileImage: string,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Posts Collection (`posts`)
```javascript
{
  id: string,
  userId: string,
  username: string,
  displayName: string,
  content: string,
  imageUrl: string,
  likes: number,
  likedBy: array,
  comments: array,
  shares: number,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

## Troubleshooting

### "Firebase: Error (auth/configuration-not-found)"
- Make sure you've added your Firebase config to `.env`
- Restart your development server after adding env variables

### "Missing or insufficient permissions"
- Check your Firestore security rules
- Make sure you're authenticated before trying to write data

### "Storage: Object 'xxx' does not exist"
- Check your Storage security rules
- Make sure the storage bucket is created in Firebase Console

## Production Considerations

Before deploying to production:

1. **Update Firestore Rules** to production-ready rules
2. **Update Storage Rules** to production-ready rules
3. **Add your production domain** to Firebase authorized domains:
   - Go to Authentication > Settings > Authorized domains
4. **Set up proper error handling** for all Firebase operations
5. **Implement rate limiting** to prevent abuse
6. **Add monitoring** using Firebase Analytics

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Cloud Storage](https://firebase.google.com/docs/storage)
