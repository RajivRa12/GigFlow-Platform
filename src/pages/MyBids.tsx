import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useUserBids } from '@/hooks/useGigs';
import { useAuth } from '@/contexts/AuthContext';
import { IndianRupee, Clock, ArrowRight, Send, CheckCircle, XCircle, Clock3, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function MyBids() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bids, isLoading } = useUserBids();

  if (!user) {
    navigate('/login');
    return null;
  }

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'accepted':
        return {
          icon: CheckCircle,
          label: 'Hired',
          className: 'bg-success text-success-foreground',
        };
      case 'rejected':
        return {
          icon: XCircle,
          label: 'Rejected',
          className: 'bg-destructive text-destructive-foreground',
        };
      default:
        return {
          icon: Clock3,
          label: 'Pending',
          className: 'bg-warning text-warning-foreground',
        };
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">My Bids</h1>
          <p className="mt-2 text-muted-foreground">Track the status of your submitted bids</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : bids.length > 0 ? (
          <div className="space-y-4">
            {bids.map((bid: any) => {
              const statusConfig = getStatusConfig(bid.status);
              const StatusIcon = statusConfig.icon;

              return (
                <Card key={bid.id} className={`transition-all ${bid.status === 'accepted' ? 'ring-2 ring-success' : ''}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <Link to={`/gig/${bid.gig_id}`}>
                          <h3 className="font-display text-lg font-semibold hover:text-primary transition-colors line-clamp-1">
                            {bid.gig?.title || 'Gig not found'}
                          </h3>
                        </Link>
                        <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          Submitted {formatDistanceToNow(new Date(bid.created_at), { addSuffix: true })}
                        </div>
                      </div>
                      <Badge className={statusConfig.className}>
                        <StatusIcon className="mr-1 h-3.5 w-3.5" />
                        {statusConfig.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-1.5">
                          <IndianRupee className="h-4 w-4 text-primary" />
                          <span className="font-display font-bold">₹{Number(bid.price).toLocaleString('en-IN')}</span>
                          <span className="text-sm text-muted-foreground">Your bid</span>
                        </div>
                        {bid.gig && (
                          <div className="text-sm text-muted-foreground">
                            Budget: ₹{Number(bid.gig.budget).toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                      <Link to={`/gig/${bid.gig_id}`}>
                        <Button variant="ghost" size="sm">
                          View Gig
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                    {bid.message && (
                      <p className="mt-4 text-sm text-muted-foreground line-clamp-2 border-t border-border pt-4">
                        {bid.message}
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 py-20">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Send className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-display text-lg font-semibold">No bids submitted yet</h3>
            <p className="mt-1 mb-6 text-sm text-muted-foreground">
              Browse open gigs and submit your first proposal
            </p>
            <Link to="/gigs">
              <Button>
                Browse Gigs
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
