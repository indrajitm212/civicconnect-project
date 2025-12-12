import { useState, useEffect } from "react";
import { Heart, MessageCircle, Share, Plus, MapPin, Filter, Bell, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { getAllReports, likeReport } from "@/services/reportService";
import { useAuth } from "@/contexts/AuthContext";

export const PublicFeed = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [unreadCount, setUnreadCount] = useState(0);
  const userName = localStorage.getItem('userName') || 'Community Member';
  const userArea = localStorage.getItem('userArea') || 'Your Area';

  // Load reports from Firebase
  useEffect(() => {
    const loadReports = async () => {
      try {
        const result = await getAllReports(200); // Load more reports for public feed
        if (result.success && result.reports) {
          setPosts(result.reports);
          setFilteredPosts(result.reports);
        }
      } catch (error) {
        console.error('Error loading reports:', error);
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  // Load unread notification count
  useEffect(() => {
    const loadUnreadCount = async () => {
      if (currentUser?.uid) {
        try {
          const { getUnreadCount } = await import('@/services/notificationService');
          const result = await getUnreadCount(currentUser.uid);
          if (result.success) {
            setUnreadCount(result.count || 0);
          }
        } catch (error) {
          console.error('Error loading unread count:', error);
        }
      }
    };

    loadUnreadCount();
    // Refresh count every 30 seconds
    const interval = setInterval(loadUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [currentUser]);

  // Filter posts when filter changes
  useEffect(() => {
    if (filter === "all") {
      setFilteredPosts(posts);
    } else {
      setFilteredPosts(posts.filter(post => post.status === filter));
    }
  }, [filter, posts]);

  // Handle like action
  const handleLike = async (postId: string) => {
    if (!currentUser) return;
    
    try {
      const result = await likeReport(postId, currentUser.uid, currentUser.displayName || currentUser.email || 'Someone');
      if (result.success) {
        // Reload reports to get updated like count
        const reportsResult = await getAllReports(200);
        if (reportsResult.success && reportsResult.reports) {
          setPosts(reportsResult.reports);
        }
      }
    } catch (error) {
      console.error('Error liking report:', error);
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pending":
        return { 
          label: "Pending Review", 
          className: "status-pending",
          color: "civic-yellow"
        };
      case "progress":
      case "in-progress":
        return { 
          label: "In Progress", 
          className: "status-progress",
          color: "civic-orange"
        };
      case "resolved":
        return { 
          label: "Resolved", 
          className: "status-resolved",
          color: "civic-green"
        };
      default:
        return { 
          label: "Unknown", 
          className: "status-pending",
          color: "civic-yellow"
        };
    }
  };

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case "low":
        return { icon: "🟢", color: "text-civic-green" };
      case "medium":
        return { icon: "🟡", color: "text-civic-yellow" };
      case "high":
        return { icon: "🟠", color: "text-civic-orange" };
      case "critical":
        return { icon: "🔴", color: "text-destructive" };
      default:
        return { icon: "⚪", color: "text-muted-foreground" };
    }
  };

  // Calculate stats from posts
  const stats = {
    active: posts.filter(p => p.status === 'pending' || p.status === 'progress' || p.status === 'in-progress').length,
    resolved: posts.filter(p => p.status === 'resolved').length,
    inProgress: posts.filter(p => p.status === 'progress' || p.status === 'in-progress').length
  };

  // Handle share
  const handleShare = async (post: any) => {
    const shareData = {
      title: `Report: ${post.category}`,
      text: `${post.description}\nLocation: ${post.location}`,
      url: window.location.origin + `/post/${post.id}`
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(shareData.url);
      alert('Link copied to clipboard!');
    }
  };

  // Handle filter change
  const handleFilterToggle = () => {
    const filters = ["all", "pending", "progress", "resolved"];
    const currentIndex = filters.indexOf(filter);
    const nextIndex = (currentIndex + 1) % filters.length;
    setFilter(filters[nextIndex]);
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Enhanced Header for Public Users */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-civic border-b border-border shadow-sm">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center civic-float">
                <div className="w-5 h-5 bg-white rounded-md"></div>
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">CivicConnect</h1>
                <p className="text-xs text-muted-foreground">{userName} • {userArea}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                className="relative"
                onClick={() => navigate("/notifications")}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-civic-orange text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </div>
                )}
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleFilterToggle}
                className={filter !== "all" ? "bg-civic-blue text-civic-blue-foreground" : ""}
                title={`Filter: ${filter}`}
              >
                <Filter className="w-5 h-5" />
                {filter !== "all" && (
                  <span className="ml-1 text-xs font-medium">{filter}</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Community Stats */}
      <div className="max-w-lg mx-auto p-4">
        <Card className="civic-card mb-4">
          <CardContent className="p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-civic-blue">{stats.active}</div>
                <div className="text-xs text-muted-foreground">Active Reports</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-civic-green">{stats.resolved}</div>
                <div className="text-xs text-muted-foreground">Resolved</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-civic-orange">{stats.inProgress}</div>
                <div className="text-xs text-muted-foreground">In Progress</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Feed */}
      <main className="pb-24">
        <div className="max-w-lg mx-auto px-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 border-4 border-civic-blue border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-sm text-muted-foreground">Loading reports...</p>
              </div>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto">
                  <Filter className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">No reports found with filter: {filter}</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setFilter("all")}
                >
                  Clear Filter
                </Button>
              </div>
            </div>
          ) : posts.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">No reports yet. Be the first to report an issue!</p>
              </div>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const statusConfig = getStatusConfig(post.status);
              const priorityConfig = getPriorityConfig(post.priority);
              const userInitials = post.userName?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
              
              return (
                <Card key={post.id} className="civic-card mb-4 overflow-hidden">
                  <CardContent className="p-0">
                    {/* Post Header */}
                    <div className="p-4 pb-3">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className="bg-civic-blue text-civic-blue-foreground text-sm font-medium">
                              {userInitials}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">{post.userName || 'Anonymous'}</span>
                              <Badge variant="outline" className="text-xs px-2 py-0.5">
                                {post.category}
                              </Badge>
                              <span className="text-sm" title={`${post.priority} priority`}>
                                {priorityConfig.icon}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3" />
                              <span>{post.location}</span>
                              <span>•</span>
                              <span>{formatTimestamp(post.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                        
                        <Badge className={`${statusConfig.className} text-xs font-medium px-3 py-1 rounded-full`}>
                          {statusConfig.label}
                        </Badge>
                      </div>

                      {/* Post Content */}
                      <div className="space-y-3">
                        <p className="text-sm text-foreground leading-relaxed">
                          {post.description}
                        </p>
                      </div>
                    </div>
                    
                    {/* Post Image */}
                    {post.imageUrls && post.imageUrls.length > 0 && (
                      <div className="relative bg-muted aspect-[4/3] mx-4 rounded-xl overflow-hidden">
                        <img 
                          src={post.imageUrls[0]} 
                          alt="Report" 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute bottom-3 left-3 right-3">
                          <div className="bg-card/90 backdrop-blur-sm rounded-lg px-3 py-2">
                            <p className="text-xs font-medium text-foreground">{post.location}</p>
                          </div>
                        </div>
                      </div>
                    )}

                  {/* Post Actions */}
                  <div className="p-4 pt-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="flex items-center gap-2 text-muted-foreground hover:text-civic-blue civic-interactive"
                          onClick={() => handleLike(post.id)}
                        >
                          <Heart className="w-4 h-4" />
                          <span className="text-sm">{post.likes}</span>
                        </Button>
                        
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="flex items-center gap-2 text-muted-foreground hover:text-civic-blue civic-interactive"
                          onClick={() => navigate(`/post/${post.id}`)}
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span className="text-sm">{post.comments?.length || 0}</span>
                        </Button>
                      </div>

                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-muted-foreground hover:text-civic-blue civic-interactive"
                        onClick={() => handleShare(post)}
                      >
                        <Share className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              );
            })
          )}
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-20 right-6 z-50">
        <Button 
          className="w-14 h-14 rounded-full shadow-civic bg-gradient-primary hover:shadow-xl transition-all duration-300 civic-float"
          onClick={() => navigate("/create")}
        >
          <Plus className="w-6 h-6 text-white" />
        </Button>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-civic border-t border-border shadow-lg">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-around py-3">
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/feed")}>
              <div className="w-6 h-6 bg-civic-blue rounded-lg flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-sm"></div>
              </div>
              <span className="text-xs text-civic-blue font-medium">Feed</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/notifications")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <Bell className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs text-muted-foreground">Updates</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/create")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <Plus className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs text-muted-foreground">Report</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/profile")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <div className="w-3 h-3 bg-muted-foreground rounded-full"></div>
              </div>
              <span className="text-xs text-muted-foreground">Profile</span>
            </Button>
          </div>
        </div>
      </nav>
    </div>
  );
};