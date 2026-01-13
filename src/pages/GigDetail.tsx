import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { BidCard } from '@/components/gigs/BidCard';
import { ReviewForm } from '@/components/reviews/ReviewForm';
import { MessageButton } from '@/components/messages/MessageButton';
import { DeadlineCountdown } from '@/components/gigs/DeadlineCountdown';
import { SkillMatch } from '@/components/gigs/SkillMatch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useGigs, useBids } from '@/hooks/useGigs';
import { useCanReview } from '@/hooks/useReviews';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, IndianRupee, User, Clock, Send, MessageSquare, AlertCircle, CheckCircle, Loader2, Sparkles, Tag } from 'lucide-react';

import { formatDistanceToNow } from 'date-fns';
import { GIG_CATEGORIES } from '@/hooks/useGigs';

export default function GigDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { gigs, completeGig } = useGigs();
  const { bids, submitBid, hireBid, isLoading: bidsLoading } = useBids(id);
  const { user } = useAuth();
  const { toast } = useToast();
  const canReview = useCanReview(id || '');
  
  const [bidMessage, setBidMessage] = useState('');
  const [bidPrice, setBidPrice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isHiring, setIsHiring] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const gig = gigs.find(g => g.id === id);
  const gigBids = bids.filter(b => b.gig_id === id);
  
  const isOwner = user?.id === gig?.owner_id;
  const hasAlreadyBid = gigBids.some(b => b.freelancer_id === user?.id);
  const hiredBid = gigBids.find(b => b.status === 'accepted');
  
  const { profile } = useProfile(user?.id);
  const userSkills = profile?.skills || [];
  
  const getCategoryLabel = (category?: string) => {
    if (!category) return 'Other';
    return GIG_CATEGORIES.find(c => c.value === category)?.label || 'Other';
  };

  if (!gig) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Gig not found</h1>
          <Link to="/gigs">
            <Button variant="outline" className="mt-4">
              <ArrowLeft className="h-4 w-4" />
              Back to Gigs
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      navigate('/login');
      return;
    }

    const price = parseFloat(bidPrice);
    if (isNaN(price) || price <= 0) {
      toast({
        title: 'Invalid price',
        description: 'Please enter a valid bid amount.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await submitBid({ gigId: gig.id, message: bidMessage, price });
      toast({
        title: 'Bid submitted!',
        description: 'Your bid has been sent to the client.',
      });
      setBidMessage('');
      setBidPrice('');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to submit bid. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHire = async (bidId: string, freelancerId: string, freelancerName: string) => {
    setIsHiring(true);
    try {
      await hireBid({ bidId, gigId: gig.id, freelancerId, freelancerName, gigTitle: gig.title });
    } finally {
      setIsHiring(false);
    }
  };

  const handleCompleteGig = async () => {
    setIsCompleting(true);
    try {
      await completeGig(gig.id);
      toast({
        title: 'Gig completed!',
        description: 'You can now leave a review.',
      });
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <Link to="/gigs">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Gigs
          </Button>
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Gig Details */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="font-display text-2xl">{gig.title}</CardTitle>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <Link to={`/profile/${gig.owner_id}`} className="flex items-center gap-1.5 hover:text-primary transition-colors">
                        <User className="h-4 w-4" />
                        {gig.owner_name}
                      </Link>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        {formatDistanceToNow(new Date(gig.created_at), { addSuffix: true })}
                      </div>
                      {!isOwner && user && (
                        <MessageButton 
                          receiverId={gig.owner_id}
                          receiverName={gig.owner_name || 'Client'}
                          gigId={gig.id}
                          gigTitle={gig.title}
                          size="sm"
                        />
                      )}
                    </div>
                  </div>
                  <Badge 
                    variant={gig.status === 'open' ? 'default' : 'secondary'}
                    className={gig.status === 'open' ? 'bg-success text-success-foreground' : gig.status === 'completed' ? 'bg-primary text-primary-foreground' : ''}
                  >
                    {gig.status === 'open' ? 'Open' : gig.status === 'in_progress' ? 'In Progress' : 'Completed'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="flex items-center gap-2 rounded-lg bg-accent/50 px-4 py-3">
                    <IndianRupee className="h-5 w-5 text-primary" />
                    <span className="font-display text-2xl font-bold">₹{gig.budget.toLocaleString('en-IN')}</span>
                    <span className="text-muted-foreground">Budget</span>
                  </div>
                  
                  {gig.deadline && (
                    <DeadlineCountdown deadline={gig.deadline} />
                  )}
                </div>
                
                {/* Category and Skills */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    {getCategoryLabel(gig.category)}
                  </Badge>
                </div>
                
                {/* Required Skills */}
                {gig.required_skills && gig.required_skills.length > 0 && (
                  <div className="mb-6">
                    <h3 className="mb-2 font-semibold flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      Required Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {gig.required_skills.map(skill => (
                        <Badge key={skill} variant="secondary">{skill}</Badge>
                      ))}
                    </div>
                    
                    {/* Skill Match for logged-in freelancers */}
                    {user && !isOwner && userSkills.length > 0 && (
                      <div className="mt-4">
                        <SkillMatch 
                          requiredSkills={gig.required_skills} 
                          userSkills={userSkills} 
                        />
                      </div>
                    )}
                  </div>
                )}
                
                <div>
                  <h3 className="mb-2 font-semibold">Description</h3>
                  <p className="whitespace-pre-wrap text-muted-foreground">{gig.description}</p>
                </div>

                {/* Complete Gig Button for Owner */}
                {isOwner && gig.status === 'in_progress' && (
                  <div className="mt-6 pt-6 border-t border-border">
                    <Button onClick={handleCompleteGig} disabled={isCompleting} className="w-full">
                      <CheckCircle className="h-4 w-4" />
                      {isCompleting ? 'Completing...' : 'Mark as Completed'}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Review Form (shows for completed gigs) */}
            {canReview && hiredBid && (
              <ReviewForm
                gigId={gig.id}
                revieweeId={isOwner ? hiredBid.freelancer_id : gig.owner_id}
                revieweeName={isOwner ? hiredBid.freelancer_name || 'Freelancer' : gig.owner_name || 'Client'}
              />
            )}

            {/* Bids Section */}
            <div>
              <div className="mb-4 flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                <h2 className="font-display text-xl font-semibold">
                  Bids ({gigBids.length})
                </h2>
              </div>

              {bidsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : gigBids.length > 0 ? (
                <div className="space-y-4">
                  {gigBids.map((bid) => (
                    <BidCard
                      key={bid.id}
                      bid={bid}
                      showHireButton={gig.status === 'open'}
                      isOwner={isOwner}
                      onHire={() => handleHire(bid.id, bid.freelancer_id, bid.freelancer_name || 'Freelancer')}
                    />
                  ))}
                </div>
              ) : (
                <Card className="border-dashed">
                  <CardContent className="py-8 text-center">
                    <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground" />
                    <p className="mt-2 text-muted-foreground">No bids yet. Be the first to submit a proposal!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Sidebar - Submit Bid */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5 text-primary" />
                  Submit a Bid
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!user ? (
                  <div className="text-center">
                    <p className="mb-4 text-sm text-muted-foreground">
                      You need to be logged in to submit a bid.
                    </p>
                    <Link to="/login">
                      <Button className="w-full">Log In to Bid</Button>
                    </Link>
                  </div>
                ) : isOwner ? (
                  <div className="flex items-center gap-2 rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                    <AlertCircle className="h-4 w-4" />
                    You can't bid on your own gig
                  </div>
                ) : gig.status !== 'open' ? (
                  <div className="flex items-center gap-2 rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                    <AlertCircle className="h-4 w-4" />
                    This gig is no longer accepting bids
                  </div>
                ) : hasAlreadyBid ? (
                  <div className="flex items-center gap-2 rounded-lg bg-accent p-4 text-sm text-accent-foreground">
                    <AlertCircle className="h-4 w-4" />
                    You've already submitted a bid
                  </div>
                ) : (
                  <form onSubmit={handleSubmitBid} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Your Bid Amount ($)</Label>
                      <Input
                        id="price"
                        type="number"
                        placeholder="Enter your price"
                        value={bidPrice}
                        onChange={(e) => setBidPrice(e.target.value)}
                        min="1"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="message">Proposal Message</Label>
                      <Textarea
                        id="message"
                        placeholder="Explain why you're the best fit for this gig..."
                        value={bidMessage}
                        onChange={(e) => setBidMessage(e.target.value)}
                        rows={4}
                        required
                      />
                    </div>
                    
                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                      <Send className="h-4 w-4" />
                      {isSubmitting ? 'Submitting...' : 'Submit Bid'}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
