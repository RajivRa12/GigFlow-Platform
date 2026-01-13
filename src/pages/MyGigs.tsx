import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { GigCard } from '@/components/gigs/GigCard';
import { Button } from '@/components/ui/button';
import { useGigs } from '@/hooks/useGigs';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Briefcase, Loader2 } from 'lucide-react';

export default function MyGigs() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getUserGigs, isLoading } = useGigs();

  if (!user) {
    navigate('/login');
    return null;
  }

  const myGigs = getUserGigs(user.id);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold sm:text-4xl">My Gigs</h1>
            <p className="mt-2 text-muted-foreground">Manage the gigs you've posted</p>
          </div>
          <Link to="/post-gig">
            <Button>
              <Plus className="h-4 w-4" />
              Post New Gig
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : myGigs.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {myGigs.map((gig) => (
              <GigCard key={gig.id} gig={gig} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 py-20">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Briefcase className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-display text-lg font-semibold">No gigs posted yet</h3>
            <p className="mt-1 mb-6 text-sm text-muted-foreground">
              Start by posting your first gig
            </p>
            <Link to="/post-gig">
              <Button>
                <Plus className="h-4 w-4" />
                Post Your First Gig
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
