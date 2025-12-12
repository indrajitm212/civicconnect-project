import { useState, useEffect } from "react";
import { ArrowLeft, BarChart3, TrendingUp, TrendingDown, Activity, Calendar, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { getAllReports } from "@/services/reportService";

const Analytics = () => {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState("30");
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      const result = await getAllReports(200); // Load up to 200 reports for analytics
      if (result.success && result.reports) {
        setReports(result.reports);
        console.log('📊 Analytics - Loaded reports:', result.reports.length);
      }
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate analytics from real data
  const calculateAnalytics = () => {
    const totalReports = reports.length;
    const resolvedReports = reports.filter(r => r.status === 'resolved').length;
    const pendingReports = reports.filter(r => r.status === 'pending').length;
    const inProgressReports = reports.filter(r => r.status === 'progress' || r.status === 'in-progress').length;
    
    // Calculate resolution rate
    const resolutionRate = totalReports > 0 
      ? Math.round((resolvedReports / totalReports) * 100) 
      : 0;
    
    // Group by category
    const categoryCounts: { [key: string]: number } = {};
    reports.forEach(report => {
      const category = report.category || 'Other';
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    });
    
    const categories = Object.entries(categoryCounts).map(([name, count]) => ({
      name,
      count,
      percentage: totalReports > 0 ? Math.round((count / totalReports) * 100) : 0,
      trend: "stable" as const
    })).sort((a, b) => b.count - a.count);
    
    return {
      totalReports,
      resolvedReports,
      pendingReports,
      inProgressReports,
      resolutionRate,
      categories
    };
  };

  const analytics = calculateAnalytics();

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
              <h1 className="text-lg font-semibold">Analytics Dashboard</h1>
              <p className="text-xs text-muted-foreground">Performance insights from real data</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[120px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 3 months</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 space-y-6">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="civic-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-muted-foreground">Total Reports</p>
                    <Activity className="w-4 h-4 text-civic-blue" />
                  </div>
                  <p className="text-2xl font-bold text-foreground">{analytics.totalReports}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <span>All time</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="civic-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-muted-foreground">Resolved</p>
                    <Activity className="w-4 h-4 text-civic-green" />
                  </div>
                  <p className="text-2xl font-bold text-foreground">{analytics.resolvedReports}</p>
                  <div className="flex items-center gap-1 text-xs text-civic-green mt-1">
                    <span>{analytics.resolutionRate}% resolved</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="civic-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-muted-foreground">In Progress</p>
                    <Activity className="w-4 h-4 text-civic-orange" />
                  </div>
                  <p className="text-2xl font-bold text-foreground">{analytics.inProgressReports}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <span>Active work</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="civic-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-muted-foreground">Pending</p>
                    <Activity className="w-4 h-4 text-civic-yellow" />
                  </div>
                  <p className="text-2xl font-bold text-foreground">{analytics.pendingReports}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <span>Awaiting action</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Category Breakdown */}
            <Card className="civic-card">
              <CardHeader>
                <CardTitle>Reports by Category</CardTitle>
                <CardDescription>Distribution of issues across different categories</CardDescription>
              </CardHeader>
              <CardContent>
                {analytics.categories.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No reports yet</p>
                ) : (
                  <div className="space-y-4">
                    {analytics.categories.map((category) => (
                      <div key={category.name} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{category.name}</span>
                          <span className="text-muted-foreground">{category.count} reports ({category.percentage}%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div 
                            className="h-full bg-civic-blue"
                            style={{ width: `${category.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Performance Summary */}
            <Card className="civic-card">
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
                <CardDescription>Key metrics at a glance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-civic-green mb-1">{analytics.resolutionRate}%</p>
                    <p className="text-xs text-muted-foreground">Resolution Rate</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-civic-orange mb-1">{analytics.inProgressReports}</p>
                    <p className="text-xs text-muted-foreground">Active Work</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-civic-yellow mb-1">{analytics.pendingReports}</p>
                    <p className="text-xs text-muted-foreground">Pending</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-civic-blue mb-1">{analytics.categories.length}</p>
                    <p className="text-xs text-muted-foreground">Categories</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-civic border-t border-border shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-around py-3">
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/feed")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <Activity className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs text-muted-foreground">Dashboard</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2">
              <div className="w-6 h-6 bg-civic-blue rounded-lg flex items-center justify-center">
                <BarChart3 className="w-3 h-3 text-white" />
              </div>
              <span className="text-xs text-civic-blue font-medium">Analytics</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/teams")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <Activity className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs text-muted-foreground">Teams</span>
            </Button>
            
            <Button variant="ghost" size="sm" className="flex flex-col items-center gap-1 p-2" onClick={() => navigate("/settings")}>
              <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center">
                <Activity className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs text-muted-foreground">Settings</span>
            </Button>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Analytics;
