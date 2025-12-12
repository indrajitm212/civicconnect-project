import { db, auth } from '../firebase/config';
import { collection, doc, setDoc, getDoc, updateDoc, deleteDoc, query, where, getDocs } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, deleteUser as deleteAuthUser } from 'firebase/auth';

interface UserData {
  username: string;
  displayName: string;
  bio?: string;
  profileImage?: string;
  userType?: 'citizen' | 'authority';
  department?: string;
  employeeId?: string;
  phone?: string;
  address?: string;
}

// Register new user
export const registerUser = async (email: string, password: string, userData: UserData) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Store additional user data in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: email,
      username: userData.username,
      displayName: userData.displayName,
      bio: userData.bio || '',
      profileImage: userData.profileImage || '',
      userType: userData.userType || 'citizen', // Default to citizen if not specified
      department: userData.department || '',
      employeeId: userData.employeeId || '',
      phone: userData.phone || '',
      address: userData.address || '',
      communityPoints: 0, // Initialize with 0 points
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    return { success: true, user };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Login user
export const loginUser = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: userCredential.user };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Logout user
export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Get user profile
export const getUserProfile = async (userId: string) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      return { success: true, data: userDoc.data() };
    }
    return { success: false, error: 'User not found' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Update user profile
export const updateUserProfile = async (userId: string, updates: Partial<UserData>) => {
  try {
    await updateDoc(doc(db, 'users', userId), {
      ...updates,
      updatedAt: new Date().toISOString()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Update user preferences
export const updateUserPreferences = async (userId: string, preferences: {
  darkMode?: boolean;
  pushNotifications?: boolean;
  emailNotifications?: boolean;
  language?: string;
}) => {
  try {
    await updateDoc(doc(db, 'users', userId), {
      preferences,
      updatedAt: new Date().toISOString()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Get user preferences
export const getUserPreferences = async (userId: string) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      const data = userDoc.data();
      return { 
        success: true, 
        preferences: data.preferences || {
          darkMode: false,
          pushNotifications: true,
          emailNotifications: true,
          language: 'English (US)'
        }
      };
    }
    return { success: false, error: 'User not found' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Add community points to user
export const addCommunityPoints = async (userId: string, points: number, reason?: string) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (!userDoc.exists()) {
      return { success: false, error: 'User not found' };
    }

    const currentPoints = userDoc.data().communityPoints || 0;
    const newPoints = currentPoints + points;

    await updateDoc(doc(db, 'users', userId), {
      communityPoints: newPoints,
      updatedAt: new Date().toISOString()
    });

    console.log(`✨ Added ${points} points to user ${userId}. Reason: ${reason || 'No reason provided'}`);
    return { success: true, newPoints };
  } catch (error: any) {
    console.error('Error adding community points:', error);
    return { success: false, error: error.message };
  }
};

// Set community points for user (overwrite)
export const setCommunityPoints = async (userId: string, points: number) => {
  try {
    await updateDoc(doc(db, 'users', userId), {
      communityPoints: points,
      updatedAt: new Date().toISOString()
    });

    return { success: true, points };
  } catch (error: any) {
    console.error('Error setting community points:', error);
    return { success: false, error: error.message };
  }
};

// Get user's community points
export const getCommunityPoints = async (userId: string) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      const points = userDoc.data().communityPoints || 0;
      return { success: true, points };
    }
    return { success: false, error: 'User not found' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Delete user account and all associated data
export const deleteUserAccount = async () => {
  try {
    const user = auth.currentUser;
    
    if (!user) {
      return { success: false, error: 'No user is currently signed in' };
    }

    const userId = user.uid;

    console.log('Starting account deletion for user:', userId);

    // Delete user's reports
    try {
      const reportsQuery = query(collection(db, 'reports'), where('userId', '==', userId));
      const reportsSnapshot = await getDocs(reportsQuery);
      console.log(`Found ${reportsSnapshot.docs.length} reports to delete`);
      
      for (const docSnapshot of reportsSnapshot.docs) {
        await deleteDoc(docSnapshot.ref);
      }
      console.log('Reports deleted successfully');
    } catch (error: any) {
      console.error('Error deleting reports:', error);
      // Continue even if reports deletion fails
    }

    // Delete user's notifications
    try {
      const notificationsQuery = query(collection(db, 'notifications'), where('userId', '==', userId));
      const notificationsSnapshot = await getDocs(notificationsQuery);
      console.log(`Found ${notificationsSnapshot.docs.length} notifications to delete`);
      
      for (const docSnapshot of notificationsSnapshot.docs) {
        await deleteDoc(docSnapshot.ref);
      }
      console.log('Notifications deleted successfully');
    } catch (error: any) {
      console.error('Error deleting notifications:', error);
      // Continue even if notifications deletion fails
    }

    // Delete user document from Firestore
    try {
      await deleteDoc(doc(db, 'users', userId));
      console.log('User document deleted successfully');
    } catch (error: any) {
      console.error('Error deleting user document:', error);
      return { 
        success: false, 
        error: `Failed to delete user profile: ${error.message}` 
      };
    }

    // Delete user from Firebase Authentication
    try {
      await deleteAuthUser(user);
      console.log('User authentication deleted successfully');
    } catch (error: any) {
      console.error('Error deleting authentication:', error);
      if (error.code === 'auth/requires-recent-login') {
        return { 
          success: false, 
          error: 'For security reasons, please log out and log back in before deleting your account.',
          requiresReauth: true
        };
      }
      throw error;
    }

    return { success: true };
  } catch (error: any) {
    console.error('Error deleting user account:', error);
    
    // Handle specific error cases
    if (error.code === 'auth/requires-recent-login') {
      return { 
        success: false, 
        error: 'For security reasons, please log out and log back in before deleting your account.',
        requiresReauth: true
      };
    }
    
    if (error.code === 'permission-denied') {
      return { 
        success: false, 
        error: 'Permission denied. Please make sure you are logged in and try again.' 
      };
    }
    
    return { success: false, error: error.message || 'An error occurred while deleting your account' };
  }
};
