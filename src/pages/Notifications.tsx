import { useState, useEffect } from "react";
import { ArrowLeft, Bell, CheckCircle, Clock, AlertTriangle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getUserNotifications, markAsRead, markAllAsRead, Notification } from "@/services/notificationService";
import { useToast } from "@/hooks/use-toast";

const Notifications = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  // Load notifications from database
  useEffect(() => {
    const loadNotifications = async () => {
      if (!currentUser?.uid) {
        console.log('No current user, skipping notification load');
        setLoading(false);
        return;
      }

      try {
        console.log('Loading notifications for user:', currentUser.uid);
        const result = await getUserNotifications(currentUser.uid);
        console.log('Notification result:', result);
        if (result.success) {
          console.log('✅ Found notifications:', result.notifications.length);
          setNotifications(result.notifications as Notification[]);
        } else {
          console.error('❌ Failed to load notifications:', result.error);
        }
      } catch (error) {
        console.error('Error loading notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, [currentUser]);

  // Handle mark all as read
  const handleMarkAllRead = async () => {
    if (!currentUser?.uid) return;

    const result = await markAllAsRead(currentUser.uid);
    if (result.success) {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      toast({
        title: "Success",
        description: "All notifications marked as read"
      });
    }
  };

  // Handle refresh notifications
  const handleRefresh = async () => {
    if (!currentUser?.uid) return;

    setLoading(true);
    try {
      console.log('🔄 Manually refreshing notifications...');
      const result = await getUserNotifications(currentUser.uid);
      console.log('Refresh result:', result);
      if (result.success) {
        setNotifications(result.notifications as Notification[]);
        toast({
          title: "Refreshed",
          description: `Found ${result.notifications.length} notifications`
        });
      }
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle single notification click
  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.read) {
      await markAsRead(notification.id);
      setNotifications(prev => prev.map(n => 
        n.id === notification.id ? { ...n, read: true } : n
      ));
    }

    if (notification.reportId) {
      navigate(`/post/${notification.reportId}`);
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
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "report_status":
        return <CheckCircle className="w-5 h-5 text-civic-green" />;
      case "comment":
        return <Bell className="w-5 h-5 text-civic-blue" />;
      case "like":
        return <Bell className="w-5 h-5 text-civic-orange" />;
      case "assignment":
        return <Clock className="w-5 h-5 text-civic-orange" />;
      case "new_report":
        return <AlertTriangle className="w-5 h-5 text-civic-yellow" />;
      case "system":
        return <AlertTriangle className="w-5 h-5 text-civic-blue" />;
      default:
        return <Bell className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getNotificationBadge = (type: string) => {
    switch (type) {
      case "report_status":
        return <Badge className="status-resolved text-xs">Status Update</Badge>;
      case "comment":
        return <Badge variant="outline" className="text-xs">Comment</Badge>;
      case "like":
        return <Badge variant="outline" className="text-xs text-civic-orange">Like</Badge>;
      case "assignment":
        return <Badge className="status-progress text-xs">Assignment</Badge>;
      case "new_report":
        return <Badge className="status-pending text-xs">New Report</Badge>;
      case "system":
        return <Badge variant="outline" className="text-xs border-civic-blue text-civic-blue">System</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-civic border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/feed")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold">Notifications</h1>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-civic-blue"
              onClick={handleRefresh}
            >
              Refresh
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-civic-blue"
              onClick={handleMarkAllRead}
            >
              Mark all read
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto p-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 border-4 border-civic-blue border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-sm text-muted-foreground">Loading notifications...</p>
            </div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto">
                <Bell className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">No notifications yet</p>
              <p className="text-xs text-muted-foreground">You'll see updates about your reports here</p>
            </div>
          </div>
        ) : (
          notifications.map((notification) => (
            <Card 
              key={notification.id} 
              className={`civic-card cursor-pointer transition-all hover:shadow-lg ${
                !notification.read ? 'border-civic-blue/30 bg-civic-blue-light/20' : ''
              }`}
              onClick={() => handleNotificationClick(notification)}
            >
              <CardContent className="p-4">
                <div className="flex gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {getNotificationIcon(notification.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-medium text-sm text-foreground">
                        {notification.title}
                      </h3>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-civic-blue rounded-full flex-shrink-0 mt-1"></div>
                      )}
                    </div>
                    
                    <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                      {notification.message}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {formatTimestamp(notification.createdAt)}
                      </span>
                      {getNotificationBadge(notification.type)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}

        {/* No more notifications message - only show if there are notifications */}
        {!loading && notifications.length > 0 && (
          <div className="text-center py-8 mb-20">
            <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Bell className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">You're all caught up!</p>
            <p className="text-xs text-muted-foreground mt-1">No more notifications to show</p>
          </div>
        )}
      </div>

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
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2">
              <div className="w-6 h-6 bg-civic-blue rounded-lg flex items-center justify-center">
                <Bell className="w-3 h-3 text-white" />
              </div>
              <span className="text-xs text-civic-blue font-medium">Updates</span>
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

export default Notifications;