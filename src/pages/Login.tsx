import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, AlertTriangle, LogIn, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/userService";
import { isFirebaseConfigured } from "../firebase/config";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase/config";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  useEffect(() => {
    // Get the selected role from localStorage
    const role = localStorage.getItem('selectedRole') || 'public';
    setSelectedRole(role);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    
    // Use Firebase authentication
    const result = await loginUser(email, password);
    
    if (result.success && result.user) {
      // Fetch user profile to get the actual userType and displayName
      const { getUserProfile } = await import('../services/userService');
      const profileResult = await getUserProfile(result.user.uid);
      
      if (profileResult.success && profileResult.data) {
        const actualUserType = profileResult.data.userType || 'citizen';
        const displayName = profileResult.data.displayName || result.user.email?.split('@')[0] || 'User';
        
        // Check if the selected role matches the user's actual role
        if (selectedRole === 'authority' && actualUserType !== 'authority') {
          setError('Access denied. This account is not registered as an authority user.');
          setIsLoading(false);
          return;
        }
        
        if (selectedRole === 'public' && actualUserType === 'authority') {
          setError('Please login as an authority user.');
          setIsLoading(false);
          return;
        }
        
        // Set the role based on actual user type from database
        const userRole = actualUserType === 'authority' ? 'authority' : 'public';
        
        localStorage.setItem('hasSeenLogin', 'true');
        localStorage.setItem('userRole', userRole);
        localStorage.setItem('userName', displayName);
        localStorage.setItem('userArea', userRole === 'authority' ? 'Downtown District' : 'Riverside');
        window.location.href = "/";
      } else {
        setError('Failed to load user profile. Please try again.');
        setIsLoading(false);
      }
    } else {
      setError(result.error || "Login failed. Please try again.");
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!resetEmail) {
      toast({
        title: "Error",
        description: "Please enter your email address",
        variant: "destructive"
      });
      return;
    }

    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      toast({
        title: "Success",
        description: "Password reset email sent! Check your inbox."
      });
      setShowResetDialog(false);
      setResetEmail("");
    } catch (error: any) {
      console.error('Password reset error:', error);
      let errorMessage = "Failed to send reset email";
      if (error.code === 'auth/user-not-found') {
        errorMessage = "No account found with this email";
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = "Invalid email address";
      }
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setResetLoading(false);
    }
  };

  const roleInfo = {
    public: {
      title: 'Community Member',
      description: 'Report and track community issues'
    },
    authority: {
      title: 'City Authority',
      description: 'Manage and resolve reports'
    }
  };

  const currentRole = selectedRole === 'authority' ? roleInfo.authority : roleInfo.public;

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo/Branding */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-20 h-20 bg-gradient-primary rounded-3xl flex items-center justify-center civic-float shadow-civic">
            <Shield className="w-12 h-12 text-white" />
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-bold text-foreground tracking-tight">CivicConnect</h1>
            <p className="text-sm text-muted-foreground">Sign in as {currentRole.title}</p>
          </div>
        </div>

        {/* Firebase Warning */}
        {!isFirebaseConfigured && (
          <Alert variant="destructive" className="border-orange-500 bg-orange-50">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              <strong>Firebase Not Configured!</strong>
              <br />
              Please add your Firebase credentials to the <code>.env</code> file.
            </AlertDescription>
          </Alert>
        )}

        {/* Login Form Card */}
        <Card className="civic-card border-2">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
            <CardDescription>Enter your credentials to access your account</CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="your@email.com"
                  className="h-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <button 
                    type="button" 
                    className="text-xs text-civic-blue hover:underline"
                    onClick={() => {
                      setResetEmail(email);
                      setShowResetDialog(true);
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="Enter your password"
                  className="h-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <Button 
                type="submit" 
                className="w-full h-11 bg-civic-blue hover:bg-civic-blue/90"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 mr-2" />
                    Sign In
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer Links */}
        <div className="text-center space-y-2">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to role selection
          </Button>
          <p className="text-sm text-muted-foreground">
            Don't have an account?{' '}
            <a 
              href={selectedRole === 'authority' ? '/register-authority' : '/register'} 
              className="text-civic-blue hover:underline font-medium"
            >
              Sign up
            </a>
          </p>
        </div>
      </div>

      {/* Password Reset Dialog */}
      <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Password</DialogTitle>
            <DialogDescription>
              Enter your email address and we'll send you a link to reset your password.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reset-email">Email Address</Label>
              <Input
                id="reset-email"
                type="email"
                placeholder="your@email.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowResetDialog(false);
                setResetEmail("");
              }}
              disabled={resetLoading}
            >
              Cancel
            </Button>
            <Button 
              onClick={handlePasswordReset}
              disabled={resetLoading}
              className="bg-civic-blue hover:bg-civic-blue/90"
            >
              {resetLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Sending...
                </>
              ) : (
                'Send Reset Link'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Login;
