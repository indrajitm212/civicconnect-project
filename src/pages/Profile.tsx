import { useState, useEffect } from "react";
import { ArrowLeft, Settings, Bell, MapPin, Calendar, Award, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getUserReports } from "@/services/reportService";
import { useToast } from "@/hooks/use-toast";

interface Report {
  id: string;
  category: string;
  description: string;
  location: string;
  status: string;
  priority: string;
  likes: number;
  imageUrls: string[];
  comments: any[];
  createdAt: any;
}

const Profile = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("reports");
  const { currentUser, userProfile } = useAuth();
  const { toast } = useToast();
  const [userReports, setUserReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  // Get user data from localStorage and Firebase - prioritize userProfile
  const userName = userProfile?.displayName || userProfile?.username || localStorage.getItem("userName") || currentUser?.displayName || currentUser?.email?.split('@')[0] || "User";
  const userArea = localStorage.getItem("userArea") || "Your District";
  const userInitials = userName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  // Fetch user's reports from database
  useEffect(() => {
    const fetchUserReports = async () => {
      if (!currentUser?.uid) return;
      
      try {
        setLoading(true);
        const result = await getUserReports(currentUser.uid);
        if (result.success) {
          setUserReports(result.reports as Report[]);
        } else {
          toast({
            title: "Error",
            description: result.error || "Failed to load your reports",
            variant: "destructive"
          });
        }
      } catch (error) {
        console.error("Error fetching user reports:", error);
        toast({
          title: "Error",
          description: "Failed to load your reports",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserReports();
  }, [currentUser]);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pending":
        return { label: "Pending", className: "status-pending" };
      case "progress":
      case "in-progress":
        return { label: "In Progress", className: "status-progress" };
      case "resolved":
        return { label: "Resolved", className: "status-resolved" };
      default:
        return { label: "Unknown", className: "status-pending" };
    }
  };

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return "Recently";
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  // Calculate stats from user reports
  const totalReports = userReports.length;
  const resolvedReports = userReports.filter(r => r.status === "resolved").length;
  const inProgressReports = userReports.filter(r => r.status === "progress" || r.status === "in-progress").length;
  const pendingReports = userReports.filter(r => r.status === "pending").length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-civic border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/feed")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold">Profile</h1>
          </div>
          <Button variant="ghost" size="icon" onClick={() => navigate("/settings")}>
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <div className="max-w-lg mx-auto">
        {/* Profile Header */}
        <div className="bg-gradient-subtle p-6 space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="w-20 h-20 border-4 border-card shadow-card">
              <AvatarImage src={userProfile?.photoURL || ""} />
              <AvatarFallback className="bg-civic-blue text-civic-blue-foreground text-xl font-bold">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-foreground">{userName}</h2>
                <Badge variant="outline" className="text-xs">
                  {userProfile?.userType === 'authority' ? '🏛️ Authority' : '👤 Citizen'}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{currentUser?.email}</p>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="w-3 h-3" />
                <span>{userArea}</span>
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar className="w-3 h-3" />
                <span>Joined {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recently'}</span>
              </div>
            </div>
          </div>

          {/* Community Points */}
          <Card className="bg-card/50 border-civic-blue/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-civic-blue" />
                  <span className="font-medium text-civic-blue">Community Points</span>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-civic-blue">{userProfile?.communityPoints || 0}</p>
                  <p className="text-xs text-muted-foreground">Earned by helping your city</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Grid */}
        <div className="p-4 grid grid-cols-4 gap-3">
          <Card className="text-center">
            <CardContent className="p-3">
              <p className="text-lg font-bold text-foreground">{totalReports}</p>
              <p className="text-xs text-muted-foreground">Total Reports</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-3">
              <p className="text-lg font-bold text-civic-green">{resolvedReports}</p>
              <p className="text-xs text-muted-foreground">Resolved</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-3">
              <p className="text-lg font-bold text-civic-orange">{inProgressReports}</p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-3">
              <p className="text-lg font-bold text-civic-yellow">{pendingReports}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </CardContent>
          </Card>
        </div>

        {/* Content Tabs */}
        <div className="p-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="reports">My Reports</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="achievements">Badges</TabsTrigger>
            </TabsList>

            <TabsContent value="reports" className="space-y-3">
              {loading ? (
                <Card className="civic-card">
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">Loading your reports...</p>
                  </CardContent>
                </Card>
              ) : userReports.length === 0 ? (
                <Card className="civic-card">
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground mb-2">No reports yet</p>
                    <Button onClick={() => navigate("/create")} size="sm">
                      Create Your First Report
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                userReports.map((report) => {
                  const statusConfig = getStatusConfig(report.status);
                  
                  return (
                    <Card 
                      key={report.id} 
                      className="civic-card cursor-pointer hover:shadow-lg transition-shadow"
                      onClick={() => navigate(`/post/${report.id}`)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="font-medium text-sm text-foreground mb-1">
                              {report.description.slice(0, 50)}{report.description.length > 50 ? '...' : ''}
                            </h3>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className="text-xs">
                                {report.category}
                              </Badge>
                              <Badge className={`${statusConfig.className} text-xs`}>
                                {statusConfig.label}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {report.priority}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mb-2">
                              📍 {report.location}
                            </p>
                          </div>
                        </div>
                        
                        {/* Show first image if available */}
                        {report.imageUrls && report.imageUrls.length > 0 && (
                          <div className="mb-2 rounded-lg overflow-hidden">
                            <img 
                              src={report.imageUrls[0]} 
                              alt="Report" 
                              className="w-full h-32 object-cover"
                            />
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{formatTimestamp(report.createdAt)}</span>
                          <div className="flex items-center gap-3">
                            <span>👍 {report.likes}</span>
                            <span>💬 {report.comments?.length || 0}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>

            <TabsContent value="activity" className="space-y-4">
              <Card className="civic-card">
                <CardHeader>
                  <CardTitle className="text-base">Recent Activity</CardTitle>
                  <CardDescription>Your recent interactions with the community</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 bg-civic-blue rounded-full"></div>
                    <span>Liked "Water main issue on Oak Street"</span>
                    <span className="text-muted-foreground ml-auto">2h</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 bg-civic-green rounded-full"></div>
                    <span>Your report "Pothole on Main St" was resolved</span>
                    <span className="text-muted-foreground ml-auto">1d</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 bg-civic-orange rounded-full"></div>
                    <span>Commented on "Broken streetlight issue"</span>
                    <span className="text-muted-foreground ml-auto">3d</span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="achievements" className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Card className="text-center p-4 bg-civic-green-light">
                  <div className="w-12 h-12 bg-civic-green rounded-2xl flex items-center justify-center mx-auto mb-2">
                    <Award className="w-6 h-6 text-civic-green-foreground" />
                  </div>
                  <h3 className="font-medium text-sm text-civic-green">Problem Solver</h3>
                  <p className="text-xs text-civic-green/80">10+ resolved reports</p>
                </Card>
                
                <Card className="text-center p-4 bg-civic-blue-light">
                  <div className="w-12 h-12 bg-civic-blue rounded-2xl flex items-center justify-center mx-auto mb-2">
                    <TrendingUp className="w-6 h-6 text-civic-blue-foreground" />
                  </div>
                  <h3 className="font-medium text-sm text-civic-blue">Community Champion</h3>
                  <p className="text-xs text-civic-blue/80">Active contributor</p>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Profile;