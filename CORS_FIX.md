# Firebase Storage CORS Fix - EASY METHOD

## Problem
CORS (Cross-Origin Resource Sharing) errors when uploading images to Firebase Storage from localhost:8081

## ✅ EASIEST SOLUTION - Firebase Console (Recommended)

### Step 1: Update Storage Rules
1. Go to: https://console.firebase.google.com/project/civic-connect-b93f8/storage/civic-connect-b93f8.appspot.com/rules
2. Replace the rules with this (already saved in storage.rules):

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{userId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /posts/{postId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /reports/{userId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

3. Click "Publish"

### Step 2: Fix CORS via Google Cloud Console
1. Go to: https://console.cloud.google.com/storage/browser?project=civic-connect-b93f8
2. Click on your bucket: **civic-connect-b93f8.appspot.com**
3. Click the **three dots menu (⋮)** or **Configuration** tab
4. Look for **CORS configuration** or **Edit CORS**
5. Add this configuration:

```json
[
  {
    "origin": ["*"],
    "method": ["GET", "HEAD", "PUT", "POST", "DELETE"],
    "maxAgeSeconds": 3600
  }
]
```

6. Click **Save**

## Alternative: Using Google Cloud SDK (Advanced)

If you have Google Cloud SDK installed:

```bash
# Login to Google Cloud
gcloud auth login

# Set project
gcloud config set project civic-connect-b93f8

# Apply CORS configuration
gsutil cors set cors.json gs://civic-connect-b93f8.appspot.com
```

## What was fixed:
1. ✅ Added 'reports/{userId}' path to storage rules
2. ✅ Created cors.json with CORS policy
3. ⏳ CORS needs to be applied via Google Cloud Console (Step 2 above)

## Verification:
After completing both steps above:
1. Refresh your app at localhost:8081
2. Try uploading an image when creating a post
3. The CORS error should be gone!

## Note:
The `*` origin in CORS is for development only. In production, replace with your actual domain.
