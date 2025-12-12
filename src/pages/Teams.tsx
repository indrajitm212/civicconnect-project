import { useState, useEffect } from "react";
import { ArrowLeft, Users, Mail, Phone, MapPin, Shield, Plus, Search, Filter, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { getAllTeams } from "@/services/teamService";
import { getAllReports, updateReport } from "@/services/reportService";
import { useToast } from "@/hooks/use-toast";

const Teams = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [teams, setTeams] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [selectedReportId, setSelectedReportId] = useState<string>("");
  const [assigningTeam, setAssigningTeam] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load teams
      const teamsResult = await getAllTeams();
      if (teamsResult.success && teamsResult.teams) {
        setTeams(teamsResult.teams);
        console.log('👥 Teams Page - Loaded teams:', teamsResult.teams.length);
      }
      
      // Load reports
      const reportsResult = await getAllReports(200);
      if (reportsResult.success && reportsResult.reports) {
        setReports(reportsResult.reports);
        console.log('📊 Teams Page - Loaded reports:', reportsResult.reports.length);
        
        // Log assigned reports
        const assignedReports = reportsResult.reports.filter(r => r.assignedTeam);
        console.log('📋 Assigned to teams:', assignedReports.length);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load teams data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Get unassigned reports
  const unassignedReports = reports.filter(r => !r.assignedTeam && (r.status === 'pending' || r.status === 'progress'));

  // Handle opening assign dialog
  const openAssignDialog = (team: any) => {
    if (unassignedReports.length === 0) {
      toast({
        title: "No Reports Available",
        description: "All reports are already assigned to teams.",
        variant: "destructive"
      });
      return;
    }
    setSelectedTeam(team);
    setSelectedReportId("");
    setAssignDialogOpen(true);
  };

  // Handle team assignment
  const handleAssignTeam = async () => {
    if (!selectedReportId || !selectedTeam) {
      toast({
        title: "Error",
        description: "Please select a report to assign.",
        variant: "destructive"
      });
      return;
    }

    try {
      setAssigningTeam(true);
      
      // Prepare clean update data - only include defined values
      const updateData: any = {
        assignedTeam: selectedTeam.name || "",
        status: "progress"
      };
      
      // Only add assignedTeamId if it exists and is not undefined
      if (selectedTeam.id && selectedTeam.id !== undefined) {
        updateData.assignedTeamId = selectedTeam.id;
      }
      
      console.log('📝 Updating report with data:', updateData);
      
      const result = await updateReport(selectedReportId, updateData);

      if (result.success) {
        // Update local state
        setReports(prev => prev.map(report => 
          report.id === selectedReportId 
            ? { ...report, ...updateData }
            : report
        ));

        toast({
          title: "Team Assigned Successfully! 🎉",
          description: `${selectedTeam.name} has been assigned to the report. The team has been notified.`,
        });

        setAssignDialogOpen(false);
        setSelectedTeam(null);
        setSelectedReportId("");
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error('Error assigning team:', error);
      toast({
        title: "Assignment Failed",
        description: error.message || "Failed to assign team. Please try again.",
        variant: "destructive"
      });
    } finally {
      setAssigningTeam(false);
    }
  };

  // Calculate team stats from actual reports
  const totalAssigned = reports.filter(r => r.assignedTeam).length;
  const totalResolved = reports.filter(r => r.status === 'resolved' && r.assignedTeam).length;
  const totalInProgress = reports.filter(r => (r.status === 'progress' || r.status === 'in-progress') && r.assignedTeam).length;
  
  console.log('📊 Teams Page - Report Status Breakdown:');
  console.log('  Total Reports Loaded:', reports.length);
  console.log('  Total Assigned to Teams:', totalAssigned);
  console.log('  Total In Progress (assigned):', totalInProgress);
  console.log('  Total Resolved (assigned):', totalResolved);
  
  // Check for duplicate teams and deduplicate by name
  const teamNames = teams.map(t => t.name);
  const uniqueTeamNames = new Set(teamNames);
  console.log('🏢 Total teams loaded:', teams.length);
  console.log('🏢 Unique team names:', uniqueTeamNames.size);
  if (teams.length !== uniqueTeamNames.size) {
    console.warn('⚠️  WARNING: Duplicate team names detected! Deduplicating...');
  }
  
  // Deduplicate teams by name - keep first occurrence of each unique name
  const uniqueTeams = teams.filter((team, index, self) => 
    index === self.findIndex(t => t.name === team.name)
  );
  console.log('🏢 Unique teams after deduplication:', uniqueTeams.length);
  
  // Create a map of team names to all their IDs (for handling duplicates)
  const teamNameToIds = new Map<string, string[]>();
  teams.forEach(team => {
    if (!teamNameToIds.has(team.name)) {
      teamNameToIds.set(team.name, []);
    }
    teamNameToIds.get(team.name)!.push(team.id);
  });
  
  // Team members representing our teams with real stats
  const teamMembers = uniqueTeams.slice(0, 10).map((team, index) => {
    // Match reports by team name OR any of the team IDs associated with that name
    const teamIds = teamNameToIds.get(team.name) || [team.id];
    const teamReports = reports.filter(r => {
      return r.assignedTeam === team.name || teamIds.includes(r.assignedTeamId);
    });
    const assigned = teamReports.length;
    const active = teamReports.filter(r => r.status === 'progress' || r.status === 'in-progress').length;
    const resolved = teamReports.filter(r => r.status === 'resolved').length;
    
    const names = [
      { name: "Sarah Johnson", role: "Team Lead", avatar: "SJ" },
      { name: "Michael Chen", role: "Field Supervisor", avatar: "MC" },
      { name: "Emily Rodriguez", role: "Operations Manager", avatar: "ER" },
      { name: "David Thompson", role: "Senior Inspector", avatar: "DT" },
      { name: "Lisa Anderson", role: "Field Coordinator", avatar: "LA" },
      { name: "James Wilson", role: "Team Lead", avatar: "JW" },
      { name: "Maria Garcia", role: "Operations Lead", avatar: "MG" },
      { name: "Robert Taylor", role: "Field Manager", avatar: "RT" },
      { name: "Jennifer Lee", role: "Supervisor", avatar: "JL" },
      { name: "Christopher Brown", role: "Team Lead", avatar: "CB" }
    ];
    
    return {
      id: index + 1,
      name: names[index].name,
      role: names[index].role,
      department: team.name,
      email: `${names[index].name.toLowerCase().replace(' ', '.')}@cityauth.gov`,
      phone: `+1 (555) 0${100 + index}`,
      avatar: names[index].avatar,
      status: assigned > 0 ? "active" : "away",
      assignedReports: assigned,
      activeReports: active,
      resolvedReports: resolved
    };
  });

  const summedActiveReports = teamMembers.reduce((sum, m) => sum + m.activeReports, 0);
  console.log('🔢 Teams Page - Summed Active Reports from Team Members:', summedActiveReports);
  console.log('🔢 Teams Page - Direct totalInProgress calculation:', totalInProgress);
  console.log('⚠️  Difference:', summedActiveReports - totalInProgress);

  // Generate departments from teams data with real report counts (use unique teams)
  const departments = uniqueTeams.map((team, index) => {
    // Match reports by team name OR any of the team IDs associated with that name
    const teamIds = teamNameToIds.get(team.name) || [team.id];
    const teamReports = reports.filter(r => {
      return r.assignedTeam === team.name || teamIds.includes(r.assignedTeamId);
    });
    const activeReports = teamReports.filter(r => r.status === 'progress' || r.status === 'in-progress').length;
    const resolvedReports = teamReports.filter(r => r.status === 'resolved').length;
    
    return {
      id: team.id, // Include the team ID!
      name: team.name,
      department: team.department || 'General',
      members: team.memberCount || 0,
      activeReports: activeReports,
      resolvedReports: resolvedReports,
      totalAssigned: teamReports.length,
      color: ["civic-blue", "civic-green", "civic-orange", "civic-yellow"][index % 4]
    };
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-civic-green text-white">Active</Badge>;
      case "away":
        return <Badge className="bg-civic-orange text-white">Away</Badge>;
      case "offline":
        return <Badge className="bg-muted text-muted-foreground">Offline</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-civic border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/feed")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">Team Management</h1>
              <p className="text-xs text-muted-foreground">Manage team members & departments</p>
            </div>
          </div>
          <Button variant="civic" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Add Member
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 space-y-6">
        {/* Assignment Status Overview */}
        {!loading && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="civic-card">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-civic-blue">{reports.length}</p>
                <p className="text-xs text-muted-foreground">Total Reports</p>
              </CardContent>
            </Card>
            <Card className="civic-card">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-civic-green">{totalAssigned}</p>
                <p className="text-xs text-muted-foreground">Assigned</p>
              </CardContent>
            </Card>
            <Card className="civic-card">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-civic-orange">{totalInProgress}</p>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </CardContent>
            </Card>
            <Card className="civic-card">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-civic-yellow">{unassignedReports.length}</p>
                <p className="text-xs text-muted-foreground">Unassigned</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search team members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button variant="outline" size="sm" className="sm:w-auto">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="members" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="members">Team Members</TabsTrigger>
            <TabsTrigger value="departments">Departments</TabsTrigger>
          </TabsList>

          {/* Team Members Tab */}
          <TabsContent value="members" className="space-y-4">
            {/* Stats Overview */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="civic-card">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-civic-blue">{teamMembers.length}</p>
                  <p className="text-xs text-muted-foreground">Total Members</p>
                </CardContent>
              </Card>
              <Card className="civic-card">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-civic-green">{teamMembers.filter(m => m.status === 'active').length}</p>
                  <p className="text-xs text-muted-foreground">Active Now</p>
                </CardContent>
              </Card>
              <Card className="civic-card">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-civic-orange">{teamMembers.reduce((sum, m) => sum + m.activeReports, 0)}</p>
                  <p className="text-xs text-muted-foreground">Active Reports</p>
                </CardContent>
              </Card>
              <Card className="civic-card">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-civic-yellow">{teamMembers.reduce((sum, m) => sum + m.resolvedReports, 0)}</p>
                  <p className="text-xs text-muted-foreground">Total Resolved</p>
                </CardContent>
              </Card>
            </div>

            {/* Team Members List */}
            <div className="grid gap-4">
              {teamMembers.map((member) => (
                <Card key={member.id} className="civic-card hover:shadow-civic transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                      {/* Avatar and Basic Info */}
                      <div className="flex items-start gap-4 flex-1">
                        <Avatar className="w-16 h-16 border-2 border-civic-blue/20">
                          <AvatarImage src="" />
                          <AvatarFallback className="bg-civic-blue text-white text-lg font-bold">
                            {member.avatar}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground">{member.name}</h3>
                            {getStatusBadge(member.status)}
                          </div>
                          <p className="text-sm text-civic-blue font-medium mb-1">{member.role}</p>
                          <p className="text-sm text-muted-foreground mb-3">{member.department}</p>
                          
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Mail className="w-3 h-3" />
                              <span>{member.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Phone className="w-3 h-3" />
                              <span>{member.phone}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex sm:flex-col gap-4 sm:gap-2 sm:items-end">
                        <div className="text-center">
                          <p className="text-xl font-bold text-civic-orange">{member.assignedReports}</p>
                          <p className="text-xs text-muted-foreground">Assigned</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xl font-bold text-civic-green">{member.resolvedReports}</p>
                          <p className="text-xs text-muted-foreground">Resolved</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Departments Tab */}
          <TabsContent value="departments" className="space-y-4">
            {loading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Loading teams...</p>
              </div>
            ) : departments.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No teams found. Initialize teams from the test page.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {departments.map((dept) => (
                  <Card key={dept.name} className="civic-card hover:shadow-civic transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 bg-${dept.color}-light rounded-2xl flex items-center justify-center`}>
                            <Shield className={`w-6 h-6 text-${dept.color}`} />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{dept.name}</CardTitle>
                            <CardDescription>{dept.department}</CardDescription>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {dept.activeReports > 0 && (
                            <Badge variant="outline" className="text-civic-green border-civic-green/30 bg-civic-green/10">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              {dept.totalAssigned} assigned
                            </Badge>
                          )}
                          <Badge variant="outline" className="text-civic-orange border-civic-orange/30">
                            {dept.activeReports} active
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <p className="text-2xl font-bold text-civic-blue">{dept.members}</p>
                            <p className="text-xs text-muted-foreground">Members</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-civic-orange">{dept.activeReports}</p>
                            <p className="text-xs text-muted-foreground">Assigned</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-civic-green">{dept.resolvedReports}</p>
                            <p className="text-xs text-muted-foreground">Resolved</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="civic" 
                            size="sm"
                            onClick={() => openAssignDialog(dept)}
                            disabled={unassignedReports.length === 0}
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Assign Report
                          </Button>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Department Overview */}
            {!loading && departments.length > 0 && (
              <Card className="civic-card">
                <CardHeader>
                  <CardTitle>Team Performance</CardTitle>
                  <CardDescription>Overall efficiency across teams</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {departments.map((dept) => {
                      const totalReports = dept.activeReports + dept.resolvedReports;
                      const efficiency = totalReports > 0 ? Math.round((dept.resolvedReports / totalReports) * 100) : 0;
                      return (
                        <div key={dept.name} className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">{dept.name}</span>
                            <span className="text-muted-foreground">{efficiency}% resolved</span>
                          </div>
                          <div className="h-2 rounded-full bg-muted overflow-hidden">
                            <div 
                              className={`h-full bg-${dept.color}`}
                              style={{ width: `${efficiency}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-civic border-t border-border shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-around py-3">
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/feed")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <Shield className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs text-muted-foreground">Dashboard</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/analytics")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <Shield className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs text-muted-foreground">Analytics</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2">
              <div className="w-6 h-6 bg-civic-blue rounded-lg flex items-center justify-center">
                <Users className="w-3 h-3 text-white" />
              </div>
              <span className="text-xs text-civic-blue font-medium">Teams</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/settings")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <Shield className="w-3 h-3 text-muted-foreground" />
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
            <DialogTitle>Assign Report to {selectedTeam?.name}</DialogTitle>
            <DialogDescription>
              Select an unassigned report to assign to this team
            </DialogDescription>
          </DialogHeader>
          
          {selectedTeam && (
            <div className="mt-2 p-4 bg-civic-blue-light rounded-lg">
              <p className="text-sm font-medium text-civic-blue">Team: {selectedTeam.name}</p>
              <p className="text-xs text-civic-blue/80 mt-1">Department: {selectedTeam.department}</p>
            </div>
          )}
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="report">Select Report *</Label>
              <Select 
                value={selectedReportId} 
                onValueChange={setSelectedReportId}
              >
                <SelectTrigger id="report">
                  <SelectValue placeholder="Choose a report to assign..." />
                </SelectTrigger>
                <SelectContent>
                  {unassignedReports.length === 0 ? (
                    <SelectItem value="none" disabled>No unassigned reports available</SelectItem>
                  ) : (
                    unassignedReports.map((report) => (
                      <SelectItem key={report.id} value={report.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{report.category} - {report.priority} Priority</span>
                          <span className="text-xs text-muted-foreground">
                            {report.location} • {report.description?.slice(0, 50)}...
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {unassignedReports.length} unassigned report(s) available
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setAssignDialogOpen(false);
                setSelectedTeam(null);
                setSelectedReportId("");
              }}
              disabled={assigningTeam}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleAssignTeam}
              className="bg-civic-orange text-civic-orange-foreground hover:bg-civic-orange/90"
              disabled={!selectedReportId || assigningTeam}
            >
              {assigningTeam ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Assigning...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Assign Team
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Teams;
