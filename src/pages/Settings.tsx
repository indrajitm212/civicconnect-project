import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import {
  ArrowLeft,
  User,
  Bell,
  Shield,
  Palette,
  Globe,
  LogOut,
  ChevronRight,
  Mail,
  MapPin,
  Save,
  Edit
} from "lucide-react";
import { logoutUser } from "../services/userService";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const Settings = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();
  const { toast } = useToast();
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState('');
  const [userArea, setUserArea] = useState('');
  const [notifications, setNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showLanguageDialog, setShowLanguageDialog] = useState(false);
  const [showPrivacyDialog, setShowPrivacyDialog] = useState(false);
  const [showTermsDialog, setShowTermsDialog] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English (US)');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dataCollection, setDataCollection] = useState(true);
  const [analytics, setAnalytics] = useState(true);
  const [locationTracking, setLocationTracking] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    // Get user data from Firebase first, then localStorage as fallback
    const name = userProfile?.displayName || userProfile?.username || localStorage.getItem('userName') || currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User';
    const email = currentUser?.email || localStorage.getItem('userEmail') || 'user@example.com';
    const role = userProfile?.userType || localStorage.getItem('userRole') || 'public';
    const area = localStorage.getItem('userArea') || 'Your Area';
    
    setUserName(name);
    setUserEmail(email);
    setUserRole(role);
    setUserArea(area);

    // Load preferences from Firebase
    const loadPreferences = async () => {
      if (currentUser?.uid) {
        const { getUserPreferences } = await import('../services/userService');
        const result = await getUserPreferences(currentUser.uid);
        if (result.success && result.preferences) {
          const prefs = result.preferences;
          setNotifications(prefs.pushNotifications ?? true);
          setEmailNotifications(prefs.emailNotifications ?? true);
          setDarkMode(prefs.darkMode ?? false);
          setSelectedLanguage(prefs.language ?? 'English (US)');
          
          // Apply dark mode if enabled
          if (prefs.darkMode) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
      }
    };

    loadPreferences();
  }, [currentUser, userProfile]);

  const handleSaveProfile = () => {
    localStorage.setItem('userName', userName);
    localStorage.setItem('userArea', userArea);
    setIsEditing(false);
    toast({
      title: "Success",
      description: "Profile updated successfully"
    });
  };

  const handleNotificationsChange = async (value: boolean) => {
    setNotifications(value);
    
    if (currentUser?.uid) {
      const { updateUserPreferences } = await import('../services/userService');
      await updateUserPreferences(currentUser.uid, {
        pushNotifications: value,
        emailNotifications,
        darkMode,
        language: selectedLanguage
      });
    }
    
    toast({
      title: value ? "Notifications Enabled" : "Notifications Disabled",
      description: value ? "You'll receive push notifications" : "Push notifications are turned off"
    });
  };

  const handleEmailNotificationsChange = async (value: boolean) => {
    setEmailNotifications(value);
    
    if (currentUser?.uid) {
      const { updateUserPreferences } = await import('../services/userService');
      await updateUserPreferences(currentUser.uid, {
        pushNotifications: notifications,
        emailNotifications: value,
        darkMode,
        language: selectedLanguage
      });
    }
    
    toast({
      title: value ? "Email Notifications Enabled" : "Email Notifications Disabled",
      description: value ? "You'll receive email updates" : "Email notifications are turned off"
    });
  };

  const handleDarkModeChange = async (value: boolean) => {
    setDarkMode(value);
    
    if (value) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    if (currentUser?.uid) {
      const { updateUserPreferences } = await import('../services/userService');
      await updateUserPreferences(currentUser.uid, {
        pushNotifications: notifications,
        emailNotifications,
        darkMode: value,
        language: selectedLanguage
      });
    }
    
    toast({
      title: value ? "Dark Mode Enabled" : "Light Mode Enabled",
      description: value ? "Switched to dark theme" : "Switched to light theme"
    });
  };

  const handleLanguageChange = async (language: string) => {
    setSelectedLanguage(language);
    setShowLanguageDialog(false);
    
    if (currentUser?.uid) {
      const { updateUserPreferences } = await import('../services/userService');
      await updateUserPreferences(currentUser.uid, {
        pushNotifications: notifications,
        emailNotifications,
        darkMode,
        language
      });
    }
    
    toast({
      title: "Language Updated",
      description: `Language set to ${language}`
    });
  };

  const handleChangePassword = async () => {
    if (!newPassword || !confirmPassword) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive"
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters",
        variant: "destructive"
      });
      return;
    }

    try {
      if (currentUser) {
        // Update password in Firebase Auth
        await updatePassword(currentUser, newPassword);
        
        setShowPasswordDialog(false);
        setNewPassword('');
        setConfirmPassword('');
        
        toast({
          title: "Success",
          description: "Password updated successfully"
        });
      } else {
        toast({
          title: "Error",
          description: "User not authenticated",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      console.error('Password update error:', error);
      let errorMessage = "Failed to update password";
      
      if (error.code === 'auth/requires-recent-login') {
        errorMessage = "Please log out and log in again before changing your password";
      } else if (error.code === 'auth/weak-password') {
        errorMessage = "Password is too weak";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      toast({
        title: "Error",
        description: "Please type DELETE to confirm",
        variant: "destructive"
      });
      return;
    }

    try {
      const { deleteUserAccount } = await import('../services/userService');
      const result = await deleteUserAccount();

      if (result.success) {
        toast({
          title: "Account Deleted",
          description: "Your account and all associated data have been permanently deleted"
        });
        
        // Clear all localStorage data
        localStorage.clear();
        
        // Redirect to signed out landing page after a brief delay
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
      } else {
        if (result.requiresReauth) {
          toast({
            title: "Re-authentication Required",
            description: result.error,
            variant: "destructive"
          });
          
          // Redirect to login page
          setTimeout(() => {
            handleLogout();
          }, 2000);
        } else {
          toast({
            title: "Error",
            description: result.error || "Failed to delete account",
            variant: "destructive"
          });
        }
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An unexpected error occurred",
        variant: "destructive"
      });
    }
  };

  const handleLogout = async () => {
    const result = await logoutUser();
    if (result.success) {
      localStorage.clear();
      window.location.href = '/';
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadge = () => {
    return userRole === 'authority' 
      ? { label: 'City Authority', color: 'bg-civic-green text-white' }
      : { label: 'Community Member', color: 'bg-civic-blue text-white' };
  };

  const roleBadge = getRoleBadge();

  return (
    <div className="min-h-screen bg-gradient-subtle pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-civic border-b border-border shadow-sm">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 p-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">Settings</h1>
              <p className="text-xs text-muted-foreground">Manage your account</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto p-4 space-y-4">
        {/* Profile Section */}
        <Card className="civic-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Avatar className="w-20 h-20 border-4 border-background">
                <AvatarFallback className="bg-gradient-primary text-white text-xl font-bold">
                  {getInitials(userName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-xl font-bold">{userName}</h2>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                  <Mail className="w-3 h-3" />
                  {userEmail}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${roleBadge.color}`}>
                    {roleBadge.label}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Information */}
        <Card className="civic-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4" />
                Account Information
              </CardTitle>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? <Save className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm">Display Name</Label>
              <Input
                id="name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="h-10"
                disabled={!isEditing}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm">Email</Label>
              <Input
                id="email"
                type="email"
                value={userEmail}
                className="h-10"
                disabled
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location" className="text-sm">Location</Label>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <Input
                  id="location"
                  value={userArea}
                  onChange={(e) => setUserArea(e.target.value)}
                  className="h-10"
                  disabled={!isEditing}
                />
              </div>
            </div>
            {isEditing && (
              <Button 
                onClick={handleSaveProfile}
                className="w-full"
                variant="civic"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Notifications Settings */}
        <Card className="civic-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Notifications
            </CardTitle>
            <CardDescription className="text-xs">
              Manage how you receive updates
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Push Notifications</p>
                <p className="text-xs text-muted-foreground">Receive updates on your device</p>
              </div>
              <Switch
                checked={notifications}
                onCheckedChange={handleNotificationsChange}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Email Notifications</p>
                <p className="text-xs text-muted-foreground">Get updates via email</p>
              </div>
              <Switch 
                checked={emailNotifications}
                onCheckedChange={handleEmailNotificationsChange}
              />
            </div>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className="civic-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Dark Mode</p>
                <p className="text-xs text-muted-foreground">Toggle dark theme</p>
              </div>
              <Switch
                checked={darkMode}
                onCheckedChange={handleDarkModeChange}
              />
            </div>
            <Separator />
            <Button 
              variant="ghost" 
              className="w-full justify-between h-auto p-3"
              onClick={() => setShowLanguageDialog(true)}
            >
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4" />
                <div className="text-left">
                  <p className="text-sm font-medium">Language</p>
                  <p className="text-xs text-muted-foreground">{selectedLanguage}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>

        {/* Security & Privacy */}
        <Card className="civic-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Security & Privacy
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button 
              variant="ghost" 
              className="w-full justify-between h-auto p-3"
              onClick={() => setShowPasswordDialog(true)}
            >
              <span className="text-sm">Change Password</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              className="w-full justify-between h-auto p-3"
              onClick={() => setShowPrivacyDialog(true)}
            >
              <span className="text-sm">Privacy Settings</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              className="w-full justify-between h-auto p-3"
              onClick={() => setShowTermsDialog(true)}
            >
              <span className="text-sm">Terms of Service</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>

        {/* Logout Button */}
        <Card className="civic-card border-destructive/50">
          <CardContent className="p-4">
            <Button
              variant="destructive"
              className="w-full"
              onClick={() => setShowLogoutDialog(true)}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </CardContent>
        </Card>

        {/* App Version */}
        <div className="text-center text-xs text-muted-foreground py-4">
          <p>CivicConnect v1.0.0</p>
          <p className="mt-1">© 2025 CivicConnect. All rights reserved.</p>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-civic border-t border-border shadow-lg">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-around py-3">
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/feed")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <div className="w-3 h-3 bg-muted-foreground rounded-sm"></div>
              </div>
              <span className="text-xs text-muted-foreground">Feed</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/notifications")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <Bell className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs text-muted-foreground">Updates</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/profile")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <div className="w-3 h-3 bg-muted-foreground rounded-full"></div>
              </div>
              <span className="text-xs text-muted-foreground">Profile</span>
            </Button>

            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/settings")}>
              <div className="w-6 h-6 bg-civic-blue rounded-lg flex items-center justify-center">
                <Shield className="w-3 h-3 text-white" />
              </div>
              <span className="text-xs text-civic-blue font-medium">Settings</span>
            </Button>
          </div>
        </div>
      </nav>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Logout?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to logout? You'll need to sign in again to access your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Change Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              Enter your new password below. Password must be at least 6 characters.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPasswordDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleChangePassword} variant="civic">
              Update Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Language Selection Dialog */}
      <Dialog open={showLanguageDialog} onOpenChange={setShowLanguageDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select Language</DialogTitle>
            <DialogDescription>
              Choose your preferred language for the app
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4">
            {['English (US)', 'English (UK)', 'Spanish', 'French', 'German', 'Hindi', 'Chinese'].map((lang) => (
              <Button
                key={lang}
                variant={selectedLanguage === lang ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => handleLanguageChange(lang)}
              >
                {lang}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Privacy Settings Dialog */}
      <Dialog open={showPrivacyDialog} onOpenChange={setShowPrivacyDialog}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Privacy Settings</DialogTitle>
            <DialogDescription>
              Manage your privacy and data collection preferences
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Data Collection</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow us to collect usage data to improve the app
                  </p>
                </div>
                <Switch
                  checked={dataCollection}
                  onCheckedChange={setDataCollection}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Analytics</Label>
                  <p className="text-sm text-muted-foreground">
                    Help us understand how you use the app
                  </p>
                </div>
                <Switch
                  checked={analytics}
                  onCheckedChange={setAnalytics}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Location Tracking</Label>
                  <p className="text-sm text-muted-foreground">
                    Use your location for better report accuracy
                  </p>
                </div>
                <Switch
                  checked={locationTracking}
                  onCheckedChange={setLocationTracking}
                />
              </div>
            </div>
            
            <div className="space-y-2 pt-4 border-t">
              <h4 className="font-medium">Your Data Rights</h4>
              <p className="text-sm text-muted-foreground">
                You have the right to access, correct, or delete your personal data at any time.
              </p>
              <Button variant="outline" className="w-full">
                Download My Data
              </Button>
              <Button 
                variant="destructive" 
                className="w-full"
                onClick={() => {
                  setShowPrivacyDialog(false);
                  setShowDeleteDialog(true);
                }}
              >
                Delete My Account
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={() => {
                setShowPrivacyDialog(false);
                toast({
                  title: "Privacy Settings Updated",
                  description: "Your privacy preferences have been saved"
                });
              }}
              className="w-full"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Terms of Service Dialog */}
      <Dialog open={showTermsDialog} onOpenChange={setShowTermsDialog}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Terms of Service</DialogTitle>
            <DialogDescription>
              Last updated: November 3, 2025
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 text-sm">
            <div>
              <h4 className="font-semibold mb-2">1. Acceptance of Terms</h4>
              <p className="text-muted-foreground">
                By accessing and using CivicConnect, you accept and agree to be bound by the terms and provision of this agreement.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">2. Use of Service</h4>
              <p className="text-muted-foreground">
                CivicConnect is a platform designed to connect community members with city authorities for reporting and resolving civic issues. You agree to use this service responsibly and for its intended purpose.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">3. User Responsibilities</h4>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Provide accurate and truthful information</li>
                <li>Report legitimate civic issues only</li>
                <li>Respect other users and authorities</li>
                <li>Not abuse or spam the system</li>
                <li>Maintain the confidentiality of your account</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">4. Privacy</h4>
              <p className="text-muted-foreground">
                Your privacy is important to us. We collect and process your data in accordance with our Privacy Policy. Report data may be shared with relevant city authorities.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">5. Content Guidelines</h4>
              <p className="text-muted-foreground">
                All reports and comments must be respectful and related to civic issues. We reserve the right to remove content that violates these guidelines.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">6. Limitation of Liability</h4>
              <p className="text-muted-foreground">
                CivicConnect serves as a platform to facilitate communication. We are not responsible for the resolution time or quality of issue resolution by authorities.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">7. Changes to Terms</h4>
              <p className="text-muted-foreground">
                We reserve the right to modify these terms at any time. Continued use of the service constitutes acceptance of modified terms.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">8. Contact</h4>
              <p className="text-muted-foreground">
                For questions about these Terms of Service, please contact us at support@civicconnect.gov
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={() => setShowTermsDialog(false)}
              className="w-full"
            >
              I Understand
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-600">Delete Account</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete your account and remove all your data from our servers.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">The following data will be permanently deleted:</p>
              <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                <li>Your profile and account information</li>
                <li>All reports you've created</li>
                <li>All notifications and comments</li>
                <li>Your community points and achievements</li>
              </ul>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="delete-confirm">
                Type <span className="font-bold">DELETE</span> to confirm
              </Label>
              <Input
                id="delete-confirm"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="Type DELETE"
                className="font-mono"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteDialog(false);
                setDeleteConfirmText('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={deleteConfirmText !== 'DELETE'}
            >
              Delete My Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Settings;
