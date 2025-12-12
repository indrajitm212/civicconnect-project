import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import { AuthProvider } from "./contexts/AuthContext";
import { testFirebaseConnection } from "./utils/firebaseTest";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RegisterAuthority from "./pages/RegisterAuthority";
import Feed from "./pages/Feed";
import CreatePost from "./pages/CreatePost";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import PostDetails from "./pages/PostDetails";
import Settings from "./pages/Settings";
import Analytics from "./pages/Analytics";
import Teams from "./pages/Teams";
import NotFound from "./pages/NotFound";
import TestPage from "./pages/TestPage";

const queryClient = new QueryClient();

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null); // null = loading

  // Simple auth check - in real app this would check tokens/session
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Test Firebase connection
        await testFirebaseConnection();
        
        // For demo purposes, show login first, then auto-redirect to feed
        const hasSeenLogin = localStorage.getItem('hasSeenLogin');
        console.log('🔐 Auth check:', { hasSeenLogin, isAuthenticated: !!hasSeenLogin });
        setIsAuthenticated(!!hasSeenLogin);
      } catch (error) {
        console.error('Auth check error:', error);
        setIsAuthenticated(false);
      }
    };
    
    checkAuth();
  }, []);

  console.log('🎨 App rendering, isAuthenticated:', isAuthenticated);

  // Show loading state while checking auth
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <div className="w-8 h-8 bg-white rounded-lg"></div>
          </div>
          <p className="text-muted-foreground">Loading CivicConnect...</p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/test" element={<TestPage />} />
              {!isAuthenticated ? (
                <>
                  <Route path="/" element={<Index />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/register-authority" element={<RegisterAuthority />} />
                  <Route path="*" element={<Index />} />
                </>
              ) : (
                <>
                  <Route path="/" element={<Feed />} />
                  <Route path="/feed" element={<Feed />} />
                  <Route path="/create" element={<CreatePost />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/teams" element={<Teams />} />
                  <Route path="/post/:id" element={<PostDetails />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </>
              )}
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
