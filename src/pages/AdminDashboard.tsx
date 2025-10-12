import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Users, 
  Activity, 
  TrendingUp, 
  PlayCircle, 
  Heart, 
  Calendar,
  ArrowLeft,
  Search,
  Shield,
  Ban,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  Clock,
  Star
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

interface UserData {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string;
  favorites_count: number;
  watch_progress_count: number;
  is_admin: boolean;
  status: 'active' | 'suspended' | 'banned';
}

interface AnalyticsData {
  totalUsers: number;
  activeUsers: number;
  totalFavorites: number;
  totalWatchProgress: number;
  popularMovies: Array<{
    tmdb_id: number;
    title: string;
    poster_path: string;
    favorites_count: number;
    watch_count: number;
  }>;
  popularTVShows: Array<{
    tmdb_id: number;
    title: string;
    poster_path: string;
    favorites_count: number;
    watch_count: number;
  }>;
  userActivity: Array<{
    date: string;
    new_users: number;
    active_users: number;
  }>;
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [users, setUsers] = useState<UserData[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState('overview');

  const loadAdminData = React.useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Load analytics data
      const analyticsResponse = await fetch('http://localhost:4000/api/admin/analytics', {
        headers: {
          'Authorization': `Bearer ${user.access_token}`
        }
      });

      if (analyticsResponse.ok) {
        const analyticsData = await analyticsResponse.json();
        setAnalytics(analyticsData);
      }

      // Load users data
      const usersResponse = await fetch('http://localhost:4000/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${user.access_token}`
        }
      });

      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        setUsers(usersData.users || []);
      }

    } catch (error) {
      console.error('Error loading admin data:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load admin data"
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    console.log('AdminDashboard useEffect: user:', user);
    // Check if user is admin
    if (!user) {
      navigate('/auth');
      return;
    }

    // For demo purposes, we'll assume all authenticated users can access admin
    // In production, you'd check user.is_admin or similar
    loadAdminData();
  }, [user, navigate, loadAdminData]);

  const handleUserAction = async (userId: string, action: 'suspend' | 'activate' | 'ban') => {
    if (!user) return;

    try {
      const response = await fetch(`http://localhost:4000/api/admin/users/${userId}/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: `User ${action}ed successfully`
        });
        loadAdminData(); // Reload data
      } else {
        throw new Error(`Failed to ${action} user`);
      }
    } catch (error) {
      console.error(`Error ${action}ing user:`, error);
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to ${action} user`
      });
    }
  };

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-4">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button 
              onClick={() => navigate('/')} 
              variant="ghost" 
              className="text-white hover:bg-white/10"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
            </div>
          </div>
          
          <Badge variant="secondary" className="text-blue-400 border-blue-400">
            Administrator
          </Badge>
        </div>

        {/* Analytics Overview */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-300">Total Users</CardTitle>
                <Users className="h-4 w-4 text-blue-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">{analytics.totalUsers}</div>
                <p className="text-xs text-gray-400">
                  {analytics.activeUsers} active users
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-300">Total Favorites</CardTitle>
                <Heart className="h-4 w-4 text-red-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">{analytics.totalFavorites}</div>
                <p className="text-xs text-gray-400">
                  Content in user lists
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-300">Watch Progress</CardTitle>
                <PlayCircle className="h-4 w-4 text-green-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">{analytics.totalWatchProgress}</div>
                <p className="text-xs text-gray-400">
                  Active watch sessions
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-300">Platform Health</CardTitle>
                <Activity className="h-4 w-4 text-purple-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-400">Healthy</div>
                <p className="text-xs text-gray-400">
                  All systems operational
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 max-w-2xl">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {analytics && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent User Activity */}
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      User Activity (Last 7 Days)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.userActivity.slice(-7).map((activity, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="text-gray-300">
                            {new Date(activity.date).toLocaleDateString()}
                          </div>
                          <div className="flex gap-4 text-sm">
                            <span className="text-green-400">
                              +{activity.new_users} new
                            </span>
                            <span className="text-blue-400">
                              {activity.active_users} active
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* System Status */}
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Activity className="h-5 w-5" />
                      System Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Database</span>
                        <Badge className="bg-green-500 text-white">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Online
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">TMDB API</span>
                        <Badge className="bg-green-500 text-white">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Connected
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Vidking Player</span>
                        <Badge className="bg-green-500 text-white">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Operational
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Storage</span>
                        <Badge className="bg-yellow-500 text-black">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          85% Used
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="users">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">User Management</CardTitle>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-gray-700 border-gray-600 text-white"
                    />
                  </div>
                </div>
                <CardDescription className="text-gray-400">
                  Manage user accounts and permissions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-700">
                      <TableHead className="text-gray-300">Email</TableHead>
                      <TableHead className="text-gray-300">Join Date</TableHead>
                      <TableHead className="text-gray-300">Activity</TableHead>
                      <TableHead className="text-gray-300">Status</TableHead>
                      <TableHead className="text-gray-300">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((userData) => (
                      <TableRow key={userData.id} className="border-gray-700">
                        <TableCell className="text-white">{userData.email}</TableCell>
                        <TableCell className="text-gray-300">
                          {new Date(userData.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-gray-300">
                          <div className="flex gap-2 text-xs">
                            <span>{userData.favorites_count} favorites</span>
                            <span>{userData.watch_progress_count} watched</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              userData.status === 'active' ? 'default' :
                              userData.status === 'suspended' ? 'secondary' : 'destructive'
                            }
                          >
                            {userData.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {userData.status === 'active' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleUserAction(userData.id, 'suspend')}
                              >
                                Suspend
                              </Button>
                            )}
                            {userData.status === 'suspended' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleUserAction(userData.id, 'activate')}
                              >
                                Activate
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleUserAction(userData.id, 'ban')}
                            >
                              <Ban className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content">
            {analytics && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Popular Movies */}
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Star className="h-5 w-5" />
                      Popular Movies
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.popularMovies.slice(0, 5).map((movie) => (
                        <div key={movie.tmdb_id} className="flex items-center gap-3">
                          <img
                            src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                            alt={movie.title}
                            className="w-12 h-16 object-cover rounded"
                          />
                          <div className="flex-1">
                            <h4 className="text-white font-medium text-sm">{movie.title}</h4>
                            <div className="flex gap-2 text-xs text-gray-400">
                              <span>{movie.favorites_count} favorites</span>
                              <span>{movie.watch_count} views</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Popular TV Shows */}
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Star className="h-5 w-5" />
                      Popular TV Shows
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.popularTVShows.slice(0, 5).map((show) => (
                        <div key={show.tmdb_id} className="flex items-center gap-3">
                          <img
                            src={`https://image.tmdb.org/t/p/w92${show.poster_path}`}
                            alt={show.title}
                            className="w-12 h-16 object-cover rounded"
                          />
                          <div className="flex-1">
                            <h4 className="text-white font-medium text-sm">{show.title}</h4>
                            <div className="flex gap-2 text-xs text-gray-400">
                              <span>{show.favorites_count} favorites</span>
                              <span>{show.watch_count} views</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Usage Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Daily Active Users</span>
                      <span className="text-white font-bold">
                        {analytics?.activeUsers || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Average Session Time</span>
                      <span className="text-white font-bold">24m</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Content Views Today</span>
                      <span className="text-white font-bold">156</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">New Favorites Today</span>
                      <span className="text-white font-bold">23</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="text-xs text-gray-400">
                      <span className="text-white">user@example.com</span> added a movie to favorites
                      <div className="text-gray-500">2 minutes ago</div>
                    </div>
                    <div className="text-xs text-gray-400">
                      <span className="text-white">viewer@demo.com</span> started watching a TV episode
                      <div className="text-gray-500">5 minutes ago</div>
                    </div>
                    <div className="text-xs text-gray-400">
                      <span className="text-white">fan@cinema.net</span> completed a movie
                      <div className="text-gray-500">12 minutes ago</div>
                    </div>
                    <div className="text-xs text-gray-400">
                      <span className="text-white">new@user.com</span> signed up
                      <div className="text-gray-500">1 hour ago</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;