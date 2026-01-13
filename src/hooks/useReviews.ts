import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface Review {
  id: string;
  gig_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer_name?: string;
  gig_title?: string;
}

export function useUserReviews(userId?: string) {
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['reviews', userId],
    queryFn: async () => {
      if (!userId) return [];
      
      // Get reviews
      const { data: reviewsData, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('reviewee_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Get reviewer profiles
      const reviewerIds = [...new Set(reviewsData.map(r => r.reviewer_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, name')
        .in('user_id', reviewerIds);
      
      const profileMap = new Map(profiles?.map(p => [p.user_id, p.name]) || []);
      
      // Get gig titles
      const gigIds = [...new Set(reviewsData.map(r => r.gig_id))];
      const { data: gigs } = await supabase
        .from('gigs')
        .select('id, title')
        .in('id', gigIds);
      
      const gigMap = new Map(gigs?.map(g => [g.id, g.title]) || []);
      
      return reviewsData.map(r => ({
        ...r,
        reviewer_name: profileMap.get(r.reviewer_id) || 'Anonymous',
        gig_title: gigMap.get(r.gig_id) || 'Unknown Gig',
      })) as Review[];
    },
    enabled: !!userId,
  });

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
    : 0;

  return { reviews, isLoading, averageRating };
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      gigId, 
      revieweeId, 
      rating, 
      comment 
    }: { 
      gigId: string; 
      revieweeId: string; 
      rating: number; 
      comment?: string;
    }) => {
      if (!user) throw new Error('Must be logged in');
      
      const { data, error } = await supabase
        .from('reviews')
        .insert({
          gig_id: gigId,
          reviewer_id: user.id,
          reviewee_id: revieweeId,
          rating,
          comment,
        })
        .select()
        .single();
      
      if (error) throw error;

      // Create notification for the reviewee
      await supabase
        .from('notifications')
        .insert({
          user_id: revieweeId,
          type: 'review',
          title: '⭐ You received a new review!',
          message: `You received a ${rating}-star review.`,
          data: { gig_id: gigId, review_id: data.id },
        });

      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', variables.revieweeId] });
      queryClient.invalidateQueries({ queryKey: ['gigs'] });
      toast({
        title: 'Review submitted!',
        description: 'Thank you for your feedback.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error submitting review',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useCanReview(gigId: string) {
  const { user } = useAuth();

  const { data: canReview = false } = useQuery({
    queryKey: ['can-review', gigId, user?.id],
    queryFn: async () => {
      if (!user || !gigId) return false;
      
      // Check if gig is completed
      const { data: gig } = await supabase
        .from('gigs')
        .select('status, owner_id, hired_freelancer_id')
        .eq('id', gigId)
        .maybeSingle();
      
      if (!gig || gig.status !== 'completed') return false;
      
      // Check if user is involved in this gig
      const isOwner = gig.owner_id === user.id;
      const isFreelancer = gig.hired_freelancer_id === user.id;
      
      if (!isOwner && !isFreelancer) return false;
      
      // Check if user already submitted a review
      const { data: existingReview } = await supabase
        .from('reviews')
        .select('id')
        .eq('gig_id', gigId)
        .eq('reviewer_id', user.id)
        .maybeSingle();
      
      return !existingReview;
    },
    enabled: !!user && !!gigId,
  });

  return canReview;
}
