import { Navbar } from '@/components/layout/Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { useGigs } from '@/hooks/useGigs';
import { useUserBids } from '@/hooks/useGigs';
import { GigActivityChart } from '@/components/dashboard/GigActivityChart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase, Send, IndianRupee, TrendingUp, CheckCircle, Clock, XCircle, Loader2 } from 'lucide-react';
import { Navigate } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const { gigs, isLoading: gigsLoading } = useGigs();
  const { bids, isLoading: bidsLoading } = useUserBids();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isLoading = gigsLoading || bidsLoading;

  // User's posted gigs
  const myGigs = gigs.filter(g => g.owner_id === user.id);
  const openGigs = myGigs.filter(g => g.status === 'open').length;
  const inProgressGigs = myGigs.filter(g => g.status === 'in_progress').length;
  const completedGigs = myGigs.filter(g => g.status === 'completed').length;

  // User's bids
  const pendingBids = bids.filter(b => b.status === 'pending').length;
  const acceptedBids = bids.filter(b => b.status === 'accepted').length;
  const rejectedBids = bids.filter(b => b.status === 'rejected').length;

  // Earnings calculation (from accepted bids)
  const totalEarnings = bids
    .filter(b => b.status === 'accepted')
    .reduce((sum, b) => sum + b.price, 0);

  // Spending calculation (from hired freelancers on user's gigs)
  const totalSpent = myGigs
    .filter(g => g.status === 'in_progress' || g.status === 'completed')
    .reduce((sum, g) => sum + g.budget, 0);

  const statCards = [
    {
      title: 'Total Gigs Posted',
      value: myGigs.length,
      icon: Briefcase,
      description: `${openGigs} open, ${inProgressGigs} in progress, ${completedGigs} completed`,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Total Bids Submitted',
      value: bids.length,
      icon: Send,
      description: `${pendingBids} pending, ${acceptedBids} accepted, ${rejectedBids} rejected`,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Total Earnings',
      value: `₹${totalEarnings.toLocaleString('en-IN')}`,
      icon: TrendingUp,
      description: 'From accepted bids as freelancer',
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Total Spent',
      value: `₹${totalSpent.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      description: 'On hired freelancers',
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
  ];

  const gigStatusCards = [
    { label: 'Open Gigs', value: openGigs, icon: Clock, color: 'text-blue-500' },
    { label: 'In Progress', value: inProgressGigs, icon: TrendingUp, color: 'text-yellow-500' },
    { label: 'Completed', value: completedGigs, icon: CheckCircle, color: 'text-green-500' },
  ];

  const bidStatusCards = [
    { label: 'Pending Bids', value: pendingBids, icon: Clock, color: 'text-blue-500' },
    { label: 'Accepted Bids', value: acceptedBids, icon: CheckCircle, color: 'text-green-500' },
    { label: 'Rejected Bids', value: rejectedBids, icon: XCircle, color: 'text-red-500' },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  // Prepare all gigs and bids for chart
  const allGigsForChart = gigs.map(g => ({
    id: g.id,
    created_at: g.created_at,
    status: g.status,
  }));

  const allBidsForChart = bids.map(b => ({
    id: b.id,
    created_at: b.created_at,
    status: b.status,
  }));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-muted-foreground">Overview of your marketplace activity</p>
        </div>

        {/* Main Stats */}
        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`rounded-lg p-2 ${stat.bgColor}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Activity Chart */}
        <div className="mb-8">
          <GigActivityChart gigs={allGigsForChart} bids={allBidsForChart} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Gig Status Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                Gigs Breakdown
              </CardTitle>
              <CardDescription>Status of your posted gigs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {gigStatusCards.map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <item.icon className={`h-5 w-5 ${item.color}`} />
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                    <span className="text-2xl font-bold">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Bid Status Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="h-5 w-5 text-primary" />
                Bids Breakdown
              </CardTitle>
              <CardDescription>Status of your submitted bids</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {bidStatusCards.map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <item.icon className={`h-5 w-5 ${item.color}`} />
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                    <span className="text-2xl font-bold">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}