import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { auth, isFirebaseConfigured } from '../firebase/config';
import { onAuthStateChanged, User } from 'firebase/auth';
import { getUserProfile } from '../services/userService';

interface AuthContextType {
  currentUser: User | null;
  userProfile: any;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If Firebase is not configured, just set loading to false
    if (!isFirebaseConfigured) {
      console.warn('Firebase not configured, skipping auth listener');
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        const profile = await getUserProfile(user.uid);
        if (profile.success) {
          setUserProfile(profile.data);
        }
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Apply dark mode from user preferences on load
  useEffect(() => {
    const applyDarkMode = async () => {
      if (currentUser && userProfile) {
        // Get dark mode preference from user profile
        const darkMode = userProfile.preferences?.darkMode;
        
        if (darkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
    };

    applyDarkMode();
  }, [currentUser, userProfile]);

  const value = {
    currentUser,
    userProfile,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
