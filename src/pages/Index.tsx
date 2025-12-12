import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Users, Building2, ArrowRight } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  const handleRoleSelection = (role: 'public' | 'authority') => {
    localStorage.setItem('selectedRole', role);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <div className="w-full max-w-4xl space-y-8">
        {/* Logo/Branding */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-24 h-24 bg-gradient-primary rounded-3xl flex items-center justify-center civic-float shadow-civic">
            <Shield className="w-12 h-12 text-white" />
          </div>
          <div className="space-y-2">
            <h1 className="text-5xl font-bold text-foreground tracking-tight">CivicConnect</h1>
            <p className="text-xl text-muted-foreground">Bridging Communities & Authorities</p>
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
              Join our platform to report issues, track their resolution, and connect with your community
              to build a better city together.
            </p>
          </div>
        </div>

        {/* Role Selection Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Public User Card */}
          <Card 
            className="civic-card group hover:shadow-civic transition-all duration-300 border-2 hover:border-civic-blue/50 cursor-pointer"
            onClick={() => handleRoleSelection('public')}
          >
            <CardHeader className="text-center pb-6">
              <div className="mx-auto w-20 h-20 bg-civic-blue-light rounded-3xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-10 h-10 text-civic-blue" />
              </div>
              <CardTitle className="text-2xl text-civic-blue">Community Member</CardTitle>
              <CardDescription className="text-base">
                Report issues and track their resolution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full bg-civic-blue hover:bg-civic-blue/90 text-white group-hover:gap-3 transition-all"
                onClick={() => handleRoleSelection('public')}
              >
                Continue as Community Member
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>

          {/* Authority Card */}
          <Card 
            className="civic-card group hover:shadow-civic transition-all duration-300 border-2 hover:border-civic-green/50 cursor-pointer"
            onClick={() => handleRoleSelection('authority')}
          >
            <CardHeader className="text-center pb-6">
              <div className="mx-auto w-20 h-20 bg-civic-green-light rounded-3xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Building2 className="w-10 h-10 text-civic-green" />
              </div>
              <CardTitle className="text-2xl text-civic-green">City Authority</CardTitle>
              <CardDescription className="text-base">
                Manage and resolve community issues
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full bg-civic-green hover:bg-civic-green/90 text-white group-hover:gap-3 transition-all"
                onClick={() => handleRoleSelection('authority')}
              >
                Continue as City Authority
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Footer Info */}
        <div className="text-center text-sm text-muted-foreground space-y-2">
          <p>Don't have an account?</p>
          <div className="flex items-center justify-center gap-3">
            <a href="/register" className="text-civic-blue hover:underline font-medium">
              Sign up as Community Member
            </a>
            <span>or</span>
            <a href="/register-authority" className="text-civic-green hover:underline font-medium">
              Sign up as Authority
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
