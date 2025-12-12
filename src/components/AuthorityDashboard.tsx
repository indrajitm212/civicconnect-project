import { useState, useEffect } from "react";
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  MapPin, 
  Users, 
  Settings, 
  BarChart3,
  Filter,
  Search,
  MessageSquare,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { getAllReports, updateReportStatus } from "@/services/reportService";
import { useToast } from "@/hooks/use-toast";
import { Timestamp } from "firebase/firestore";
import { useAuth } from "@/contexts/AuthContext";

export const AuthorityDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currentUser, userProfile } = useAuth();
  const [issues, setIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<any>(null);
  const [assignmentData, setAssignmentData] = useState({
    team: "",
    notes: "",
    estimatedCompletion: ""
  });
  const [availableTeams, setAvailableTeams] = useState<string[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(false);
  
  // Get user data from userProfile with fallbacks
  const userName = userProfile?.displayName || userProfile?.username || localStorage.getItem('userName') || currentUser?.displayName || currentUser?.email?.split('@')[0] || 'City Official';
  const userArea = localStorage.getItem('userArea') || 'Downtown District';

  // Load reports from database
  useEffect(() => {
    loadReports();
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      setTeamsLoading(true);
      const { getActiveTeams, initializeDefaultTeams } = await import('@/services/teamService');
      const result = await getActiveTeams();
      
      if (result.success && result.teams && result.teams.length > 0) {
        const teamNames = result.teams.map((team: any) => team.name);
        setAvailableTeams(teamNames);
      } else {
        // Initialize default teams if database is empty
        console.log('No teams found in database, initializing default teams...');
        await initializeDefaultTeams();
        
        // Reload teams after initialization
        const reloadResult = await getActiveTeams();
        if (reloadResult.success && reloadResult.teams) {
          const teamNames = reloadResult.teams.map((team: any) => team.name);
          setAvailableTeams(teamNames);
        }
      }
    } catch (error) {
      console.error('Error loading teams:', error);
      // Fallback to default teams if everything fails
      setAvailableTeams([
        "Road Maintenance Team",
        "Sanitation Team A",
        "Sanitation Team B",
        "Water Department",
        "Electrical Services",
        "Parks & Recreation",
        "Building Inspection",
        "Emergency Services"
      ]);
      
      toast({
        title: "Info",
        description: "Using default teams. Check console for details.",
        variant: "default"
      });
    } finally {
      setTeamsLoading(false);
    }
  };

  const loadReports = async () => {
    try {
      setLoading(true);
      const result = await getAllReports(100); // Get more reports for authorities
      if (result.success && result.reports) {
        console.log('📊 Authority Dashboard - Loaded reports:', result.reports.length);
        
        // Debug: Count status values
        const statusCounts: Record<string, number> = {};
        result.reports.forEach((r: any) => {
          const status = r.status || 'undefined';
          statusCounts[status] = (statusCounts[status] || 0) + 1;
        });
        console.log('📊 Status breakdown:', JSON.stringify(statusCounts, null, 2));
        console.table(statusCounts);
        
        setIssues(result.reports);
      }
    } catch (error) {
      console.error('Error loading reports:', error);
      toast({
        title: "Error",
        description: "Failed to load reports. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pending":
        return { 
          label: "Needs Action", 
          className: "status-pending",
          color: "civic-yellow",
          icon: Clock
        };
      case "progress":
      case "in-progress": // Handle both variants
        return { 
          label: "In Progress", 
          className: "status-progress",
          color: "civic-orange",
          icon: Settings
        };
      case "resolved":
        return { 
          label: "Resolved", 
          className: "status-resolved",
          color: "civic-green",
          icon: CheckCircle
        };
      default:
        return { 
          label: "Unknown", 
          className: "status-pending",
          color: "civic-yellow",
          icon: Clock
        };
    }
  };

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case "low":
        return { label: "Low", color: "text-civic-green", bg: "bg-civic-green-light" };
      case "medium":
        return { label: "Medium", color: "text-civic-yellow", bg: "bg-civic-yellow-light" };
      case "high":
        return { label: "High", color: "text-civic-orange", bg: "bg-civic-orange-light" };
      case "critical":
        return { label: "Critical", color: "text-destructive", bg: "bg-destructive/10" };
      default:
        return { label: "Unknown", color: "text-muted-foreground", bg: "bg-muted" };
    }
  };

  const updateStatus = async (issueId: string, newStatus: string) => {
    try {
      const result = await updateReportStatus(issueId, newStatus);
      if (result.success) {
        // Update local state
        setIssues(prev => prev.map(issue => 
          issue.id === issueId 
            ? { ...issue, status: newStatus }
            : issue
        ));
        toast({
          title: "Success",
          description: "Report status updated successfully.",
        });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: "Error",
        description: "Failed to update status. Please try again.",
        variant: "destructive"
      });
    }
  };

  const openAssignDialog = (issue: any) => {
    setSelectedIssue(issue);
    setAssignmentData({
      team: issue.assignedTeam || "",
      notes: issue.assignmentNotes || "",
      estimatedCompletion: issue.estimatedCompletion || ""
    });
    setAssignDialogOpen(true);
  };

  const handleAssignTeam = async () => {
    if (!selectedIssue || !assignmentData.team) {
      toast({
        title: "Error",
        description: "Please select a team to assign.",
        variant: "destructive"
      });
      return;
    }

    try {
      const { updateReport } = await import("@/services/reportService");
      const result = await updateReport(selectedIssue.id, {
        assignedTeam: assignmentData.team,
        assignmentNotes: assignmentData.notes,
        estimatedCompletion: assignmentData.estimatedCompletion,
        status: "progress" // Automatically move to "in progress" when assigned
      });

      if (result.success) {
        // Update local state
        setIssues(prev => prev.map(issue => 
          issue.id === selectedIssue.id 
            ? { 
                ...issue, 
                assignedTeam: assignmentData.team,
                assignmentNotes: assignmentData.notes,
                estimatedCompletion: assignmentData.estimatedCompletion,
                status: "progress"
              }
            : issue
        ));
        
        toast({
          title: "Success",
          description: `Report assigned to ${assignmentData.team}`,
        });
        
        setAssignDialogOpen(false);
        setSelectedIssue(null);
        setAssignmentData({ team: "", notes: "", estimatedCompletion: "" });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error assigning team:', error);
      toast({
        title: "Error",
        description: "Failed to assign team. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Format timestamp for display
  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    
    let date: Date;
    if (timestamp instanceof Timestamp) {
      date = timestamp.toDate();
    } else if (timestamp?.seconds) {
      date = new Date(timestamp.seconds * 1000);
    } else {
      date = new Date(timestamp);
    }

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

  const filteredIssues = issues.filter(issue => {
    // Handle both "progress" and "in-progress" status values
    const normalizedStatus = issue.status === "in-progress" ? "progress" : issue.status;
    if (filter !== "all" && normalizedStatus !== filter) return false;
    if (searchQuery && !issue.description.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !issue.location.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const stats = {
    pending: issues.filter(i => i.status === "pending").length,
    progress: issues.filter(i => i.status === "progress" || i.status === "in-progress").length,
    resolved: issues.filter(i => i.status === "resolved").length,
    total: issues.length
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Authority Header */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-civic border-b border-border shadow-sm">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-success rounded-xl flex items-center justify-center civic-float">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold text-foreground">Authority Dashboard</h1>
                  <Badge variant="outline" className="text-xs bg-civic-green-light text-civic-green border-civic-green">
                    🏛️ Authority
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{userName} • {userArea}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  console.log('🔄 Refreshing reports...');
                  loadReports();
                }}
                title="Refresh reports"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
                </svg>
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate("/analytics")}
              >
                <BarChart3 className="w-5 h-5" />
              </Button>
              
              <Button variant="ghost" size="sm" onClick={() => navigate("/settings")}>
                <Settings className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4">
        {/* Stats Dashboard */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="civic-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-civic-yellow">{stats.pending}</div>
              <div className="text-xs text-muted-foreground">Pending Review</div>
            </CardContent>
          </Card>
          
          <Card className="civic-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-civic-orange">{stats.progress}</div>
              <div className="text-xs text-muted-foreground">In Progress</div>
            </CardContent>
          </Card>
          
          <Card className="civic-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-civic-green">{stats.resolved}</div>
              <div className="text-xs text-muted-foreground">Resolved</div>
            </CardContent>
          </Card>
          
          <Card className="civic-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-civic-blue">{stats.total}</div>
              <div className="text-xs text-muted-foreground">Total Issues</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="civic-card mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search issues by description or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10"
                />
              </div>
              
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-full sm:w-48 h-10">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Issues</SelectItem>
                  <SelectItem value="pending">Pending Review</SelectItem>
                  <SelectItem value="progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Issues List */}
        <div className="space-y-4">
          {loading ? (
            <Card className="civic-card">
              <CardContent className="p-8 text-center text-muted-foreground">
                Loading reports...
              </CardContent>
            </Card>
          ) : filteredIssues.length === 0 ? (
            <Card className="civic-card">
              <CardContent className="p-8 text-center text-muted-foreground">
                No reports found. {filter !== "all" && "Try changing the filter."}
              </CardContent>
            </Card>
          ) : (
            filteredIssues.map((issue) => {
              const statusConfig = getStatusConfig(issue.status);
              const priorityConfig = getPriorityConfig(issue.priority);
              const StatusIcon = statusConfig.icon;
              const timestamp = formatTimestamp(issue.createdAt);
              const userName = issue.userName || 'Anonymous';
              const userInitials = userName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
              
              return (
                <Card key={issue.id} className="civic-card hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate(`/post/${issue.id}`)}>
                  <CardContent className="p-0">
                    {/* Issue Header */}
                    <div className="p-4 border-b border-border">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className="bg-civic-blue text-civic-blue-foreground text-sm font-medium">
                              {userInitials}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm">
                                {userName}
                              </span>
                              <Badge variant="outline" className="text-xs px-2 py-0.5">
                                {issue.category}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3" />
                              <span>{issue.location}</span>
                              <span>•</span>
                              <span>{timestamp}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Badge className={`text-xs px-2 py-1 ${priorityConfig.bg} ${priorityConfig.color} border-0`}>
                            {priorityConfig.label} Priority
                          </Badge>
                          <Badge className={`${statusConfig.className} text-xs font-medium px-3 py-1 rounded-full`}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {statusConfig.label}
                          </Badge>
                        </div>
                      </div>

                      <p className="text-sm text-foreground leading-relaxed mb-3">
                        {issue.description}
                      </p>

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            {issue.likes || 0} likes
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageSquare className="w-3 h-3" />
                            {issue.comments?.length || 0} comments
                          </span>
                        </div>
                        {issue.assignedTeam && (
                          <Badge variant="outline" className="text-xs bg-civic-blue-light text-civic-blue border-civic-blue">
                            <Users className="w-3 h-3 mr-1" />
                            {issue.assignedTeam}
                          </Badge>
                        )}
                      </div>

                      {issue.estimatedCompletion && (
                        <div className="mt-2 pt-2 border-t border-border">
                          <p className="text-xs text-muted-foreground">
                            <Clock className="w-3 h-3 inline mr-1" />
                            ETA: <span className="text-foreground font-medium">{issue.estimatedCompletion}</span>
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="p-4 bg-secondary/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          {issue.status === "pending" && (
                            <>
                              <Button 
                                size="sm" 
                                className="bg-civic-orange text-civic-orange-foreground hover:bg-civic-orange/90"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateStatus(issue.id, "progress");
                                }}
                              >
                                Start Work
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                openAssignDialog(issue);
                              }}
                            >
                              Assign Team
                            </Button>
                          </>
                        )}
                        
                        {issue.status === "progress" && (
                          <>
                            <Button 
                              size="sm" 
                              className="bg-civic-green text-civic-green-foreground hover:bg-civic-green/90"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus(issue.id, "resolved");
                              }}
                            >
                              Mark Resolved
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                openAssignDialog(issue);
                              }}
                            >
                              Update Progress
                            </Button>
                          </>
                        )}

                        {issue.status === "resolved" && (
                          <Button size="sm" variant="outline" disabled>
                            ✓ Completed
                          </Button>
                        )}
                      </div>

                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/post/${issue.id}`);
                        }}
                        className="text-civic-blue hover:text-civic-blue"
                      >
                        View Details
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          }))}
        </div>
      </div>

      {/* Bottom Navigation for Authority */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-civic border-t border-border shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-around py-3">
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/feed")}>
              <div className="w-6 h-6 bg-civic-green rounded-lg flex items-center justify-center">
                <CheckCircle className="w-3 h-3 text-white" />
              </div>
              <span className="text-xs text-civic-green font-medium">Dashboard</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/analytics")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <BarChart3 className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs text-muted-foreground">Analytics</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/teams")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <Users className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs text-muted-foreground">Teams</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/settings")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <Settings className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs text-muted-foreground">Settings</span>
            </Button>
          </div>
        </div>
      </nav>

      {/* Assign Team Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Assign Team to Report</DialogTitle>
            <DialogDescription>
              Select a team to handle this report
            </DialogDescription>
          </DialogHeader>
          
          {selectedIssue && (
            <div className="mt-2 px-6">
              <p className="text-sm font-medium text-foreground">{selectedIssue.description.slice(0, 100)}...</p>
              <p className="text-xs text-muted-foreground mt-1">📍 {selectedIssue.location}</p>
            </div>
          )}
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="team">Select Team *</Label>
              <Select 
                value={assignmentData.team} 
                onValueChange={(value) => setAssignmentData(prev => ({ ...prev, team: value }))}
              >
                <SelectTrigger id="team">
                  <SelectValue placeholder="Choose a team..." />
                </SelectTrigger>
                <SelectContent>
                  {availableTeams.map((team) => (
                    <SelectItem key={team} value={team}>
                      {team}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="estimatedCompletion">Estimated Completion</Label>
              <Input
                id="estimatedCompletion"
                placeholder="e.g., 2 days, Tomorrow, Next week..."
                value={assignmentData.estimatedCompletion}
                onChange={(e) => setAssignmentData(prev => ({ ...prev, estimatedCompletion: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Assignment Notes</Label>
              <Textarea
                id="notes"
                placeholder="Add any special instructions or notes for the team..."
                value={assignmentData.notes}
                onChange={(e) => setAssignmentData(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
              />
            </div>

            {selectedIssue?.assignedTeam && (
              <div className="p-3 bg-civic-blue-light rounded-lg">
                <p className="text-xs text-civic-blue font-medium">Currently Assigned</p>
                <p className="text-sm text-civic-blue mt-1">{selectedIssue.assignedTeam}</p>
                {selectedIssue.estimatedCompletion && (
                  <p className="text-xs text-civic-blue/80 mt-1">ETA: {selectedIssue.estimatedCompletion}</p>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setAssignDialogOpen(false);
                setSelectedIssue(null);
                setAssignmentData({ team: "", notes: "", estimatedCompletion: "" });
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleAssignTeam}
              className="bg-civic-orange text-civic-orange-foreground hover:bg-civic-orange/90"
            >
              Assign Team
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};