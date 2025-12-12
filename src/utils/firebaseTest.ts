import { auth, db, storage, isFirebaseConfigured } from '../firebase/config';

export const testFirebaseConnection = async () => {
  console.log('🔥 Testing Firebase Connection...');
  console.log('================================');
  
  // Test 1: Check if Firebase is configured
  console.log('\n📋 Test 1: Configuration Check');
  console.log('Is Firebase Configured:', isFirebaseConfigured);
  console.log('API Key:', import.meta.env.VITE_FIREBASE_API_KEY ? '✅ Present' : '❌ Missing');
  console.log('Project ID:', import.meta.env.VITE_FIREBASE_PROJECT_ID || '❌ Missing');
  
  if (!isFirebaseConfigured) {
    console.error('❌ Firebase is not properly configured!');
    return { success: false, error: 'Firebase not configured' };
  }

  // Test 2: Check Auth instance
  console.log('\n🔐 Test 2: Authentication Service');
  try {
    if (auth) {
      console.log('✅ Auth instance created');
      console.log('Current User:', auth.currentUser ? auth.currentUser.email : 'Not logged in');
    } else {
      console.error('❌ Auth instance failed');
    }
  } catch (error: any) {
    console.error('❌ Auth error:', error.message);
  }

  // Test 3: Check Firestore instance
  console.log('\n📚 Test 3: Firestore Database');
  try {
    if (db) {
      console.log('✅ Firestore instance created');
      console.log('Database type:', db.type);
    } else {
      console.error('❌ Firestore instance failed');
    }
  } catch (error: any) {
    console.error('❌ Firestore error:', error.message);
  }

  // Test 4: Check Storage instance
  console.log('\n📦 Test 4: Cloud Storage');
  try {
    if (storage) {
      console.log('✅ Storage instance created');
      console.log('Storage bucket:', import.meta.env.VITE_FIREBASE_STORAGE_BUCKET);
    } else {
      console.error('❌ Storage instance failed');
    }
  } catch (error: any) {
    console.error('❌ Storage error:', error.message);
  }

  // Test 5: Try to connect to Firestore
  console.log('\n🌐 Test 5: Network Connection');
  try {
    const { collection, getDocs, limit, query } = await import('firebase/firestore');
    const testQuery = query(collection(db, 'users'), limit(1));
    await getDocs(testQuery);
    console.log('✅ Successfully connected to Firestore');
  } catch (error: any) {
    if (error.code === 'permission-denied') {
      console.log('⚠️  Connected but permission denied (expected if no data yet)');
    } else {
      console.error('❌ Connection error:', error.message);
    }
  }

  console.log('\n================================');
  console.log('🎉 Firebase Connection Test Complete!');
  
  return { success: true };
};
