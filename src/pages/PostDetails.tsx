import { useState, useEffect } from "react";
import { ArrowLeft, Heart, MessageCircle, Share, MapPin, Calendar, Flag, Bell, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getReport, deleteReport, likeReport, addComment } from "@/services/reportService";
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

const PostDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [post, setPost] = useState<any>(null);
  const [newComment, setNewComment] = useState("");
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Fetch report data
  useEffect(() => {
    const fetchReport = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const result = await getReport(id);
        if (result.success && result.report) {
          setPost(result.report);
          // Check if current user liked this post
          const reportData = result.report as any;
          if (currentUser?.uid && reportData.likedBy?.includes(currentUser.uid)) {
            setIsLiked(true);
          }
        } else {
          toast({
            title: "Error",
            description: "Report not found",
            variant: "destructive"
          });
          navigate("/feed");
        }
      } catch (error) {
        console.error("Error fetching report:", error);
        toast({
          title: "Error",
          description: "Failed to load report",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [id, currentUser]);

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

  const handleLike = async () => {
    if (!currentUser?.uid || !id) return;

    try {
      const result = await likeReport(id, currentUser.uid, currentUser.displayName || currentUser.email || 'Someone');
      if (result.success) {
        setIsLiked(!isLiked);
        setPost((prev: any) => ({
          ...prev,
          likes: isLiked ? prev.likes - 1 : prev.likes + 1,
          likedBy: isLiked 
            ? prev.likedBy.filter((uid: string) => uid !== currentUser.uid)
            : [...(prev.likedBy || []), currentUser.uid]
        }));
      }
    } catch (error) {
      console.error("Error liking report:", error);
    }
  };

  const handleDelete = async () => {
    if (!id || !currentUser?.uid) return;

    try {
      setDeleting(true);
      const result = await deleteReport(id);
      if (result.success) {
        toast({
          title: "Success",
          description: "Report deleted successfully"
        });
        navigate("/profile");
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to delete report",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error deleting report:", error);
      toast({
        title: "Error",
        description: "Failed to delete report",
        variant: "destructive"
      });
    } finally {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !currentUser?.uid || !id) return;

    try {
      const userName = localStorage.getItem("userName") || currentUser.email || "User";
      const result = await addComment(id, {
        userId: currentUser.uid,
        userName,
        text: newComment.trim(),
        timestamp: new Date().toISOString()
      });

      if (result.success) {
        setPost((prev: any) => ({
          ...prev,
          comments: [...(prev.comments || []), {
            userId: currentUser.uid,
            userName,
            text: newComment.trim(),
            timestamp: new Date().toISOString()
          }]
        }));
        setNewComment("");
        toast({
          title: "Success",
          description: "Comment added"
        });
      }
    } catch (error) {
      console.error("Error adding comment:", error);
      toast({
        title: "Error",
        description: "Failed to add comment",
        variant: "destructive"
      });
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAddComment();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading report...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Report not found</p>
      </div>
    );
  }

  const statusConfig = getStatusConfig(post.status);
  const isOwner = currentUser?.uid === post.userId;
  const userInitials = post.userName?.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) || "U";

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-civic border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/feed")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold">Report Details</h1>
          </div>
          <Button variant="ghost" size="icon">
            <Share className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <div className="max-w-lg mx-auto">
        {/* Post Header */}
        <div className="p-4 bg-card border-b border-border">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3 flex-1">
              <Avatar className="w-12 h-12">
                <AvatarFallback className="bg-civic-blue text-civic-blue-foreground font-medium">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium">{post.userName}</span>
                  <Badge variant="outline" className="text-xs px-2 py-0.5">
                    {post.category}
                  </Badge>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3" />
                  <span>{post.location}</span>
                  <span>•</span>
                  <span>{formatTimestamp(post.createdAt)}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge className={`${statusConfig.className} text-xs font-medium px-3 py-1 rounded-full`}>
                {statusConfig.label}
              </Badge>
              {isOwner && (
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => setShowDeleteDialog(true)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Report Number */}
          <div className="bg-muted rounded-lg p-3 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Report ID:</span>
              <span className="font-mono font-medium">{post.id.slice(0, 12).toUpperCase()}</span>
            </div>
          </div>
        </div>

        {/* Post Images */}
        {post.imageUrls && post.imageUrls.length > 0 ? (
          <div className="relative aspect-[4/3] bg-muted">
            <img 
              src={post.imageUrls[0]} 
              alt="Report" 
              className="w-full h-full object-cover"
            />
            {post.imageUrls.length > 1 && (
              <div className="absolute top-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
                +{post.imageUrls.length - 1} more
              </div>
            )}
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-card/90 backdrop-blur-sm rounded-xl px-4 py-3">
                <p className="font-medium text-foreground mb-1">{post.location}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Reported {formatTimestamp(post.createdAt)}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative aspect-[4/3] bg-muted">
            <div className="absolute inset-0 bg-gradient-to-br from-muted via-muted/50 to-muted flex items-center justify-center">
              <div className={`w-20 h-20 rounded-3xl bg-${statusConfig.color}-light flex items-center justify-center`}>
                <MapPin className={`w-10 h-10 text-${statusConfig.color}`} />
              </div>
            </div>
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-card/90 backdrop-blur-sm rounded-xl px-4 py-3">
                <p className="font-medium text-foreground mb-1">{post.location}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Reported {formatTimestamp(post.createdAt)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Post Description */}
        <div className="p-4 bg-card border-b border-border">
          <p className="text-foreground leading-relaxed mb-4">
            {post.description}
          </p>
          
          {/* Priority and Status */}
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="outline" className="flex items-center gap-1">
              <Flag className="w-3 h-3" />
              Normal Priority
            </Badge>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm" 
                className={`flex items-center gap-2 ${isLiked ? 'text-civic-blue' : 'text-muted-foreground'} hover:text-civic-blue civic-interactive`}
                onClick={handleLike}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                <span className="text-sm">{post.likes}</span>
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-2 text-muted-foreground hover:text-civic-blue civic-interactive"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="text-sm">{post.comments?.length || 0}</span>
              </Button>
            </div>
            
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Share className="w-4 h-4" />
              Share
            </Button>
          </div>
        </div>

        {/* Comments Section */}
        <div className="p-4 space-y-4">
          <h3 className="font-semibold text-foreground">Comments ({post.comments?.length || 0})</h3>
          
          {/* Add Comment */}
          <form onSubmit={handleCommentSubmit} className="space-y-3">
            <Textarea
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="resize-none rounded-xl"
              rows={3}
            />
            <div className="flex justify-end">
              <Button 
                type="submit" 
                variant="civic" 
                size="sm"
                disabled={!newComment.trim()}
              >
                Post Comment
              </Button>
            </div>
          </form>

          {/* Comments List */}
          <div className="space-y-4">
            {(!post.comments || post.comments.length === 0) ? (
              <p className="text-center text-muted-foreground text-sm py-4">
                No comments yet. Be the first to comment!
              </p>
            ) : (
              post.comments.map((comment: any, index: number) => {
                const commentInitials = comment.userName?.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) || "U";
                return (
                  <Card key={index} className="civic-card">
                    <CardContent className="p-4">
                      <div className="flex gap-3">
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          <AvatarFallback className="text-xs bg-muted">
                            {commentInitials}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">
                              {comment.userName}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatTimestamp(comment.timestamp)}
                            </span>
                          </div>
                          
                          <p className="text-sm text-foreground leading-relaxed">
                            {comment.text}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Report?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this report? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDelete}
                disabled={deleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deleting ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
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

export default PostDetails;