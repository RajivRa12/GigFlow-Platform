import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export const GIG_CATEGORIES = [
  { value: 'web-development', label: 'Web Development' },
  { value: 'mobile-development', label: 'Mobile Development' },
  { value: 'backend', label: 'Backend Development' },
  { value: 'design', label: 'UI/UX Design' },
  { value: 'data-science', label: 'Data Science & ML' },
  { value: 'devops', label: 'DevOps & Cloud' },
  { value: 'other', label: 'Other' },
] as const;

export type GigCategory = typeof GIG_CATEGORIES[number]['value'];

export interface Gig {
  id: string;
  title: string;
  description: string;
  budget: number;
  category: GigCategory;
  owner_id: string;
  owner_name?: string;
  status: 'open' | 'in_progress' | 'completed';
  hired_freelancer_id?: string;
  deadline?: string | null;
  required_skills?: string[];
  created_at: string;
  updated_at: string;
}

export interface Bid {
  id: string;
  gig_id: string;
  freelancer_id: string;
  freelancer_name?: string;
  message: string;
  price: number;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
}

export function useGigs() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: gigs = [], isLoading } = useQuery({
    queryKey: ['gigs'],
    queryFn: async () => {
      // First get all gigs
      const { data: gigsData, error: gigsError } = await supabase
        .from('gigs')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (gigsError) throw gigsError;
      
      // Get owner profiles for all gigs
      const ownerIds = [...new Set(gigsData.map(g => g.owner_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, name')
        .in('user_id', ownerIds);
      
      const profileMap = new Map(profiles?.map(p => [p.user_id, p.name]) || []);
      
      return gigsData.map(g => ({
        ...g,
        owner_name: profileMap.get(g.owner_id) || 'Unknown',
      })) as Gig[];
    },
  });

  const createGigMutation = useMutation({
    mutationFn: async ({ title, description, budget, category, deadline, required_skills }: { 
      title: string; 
      description: string; 
      budget: number; 
      category: GigCategory;
      deadline?: string;
      required_skills?: string[];
    }) => {
      if (!user) throw new Error('Must be logged in');
      
      const { data, error } = await supabase
        .from('gigs')
        .insert({
          title,
          description,
          budget,
          category,
          deadline: deadline || null,
          required_skills: required_skills || [],
          owner_id: user.id,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gigs'] });
    },
  });

  const completeGigMutation = useMutation({
    mutationFn: async (gigId: string) => {
      const { error } = await supabase
        .from('gigs')
        .update({ status: 'completed' })
        .eq('id', gigId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gigs'] });
    },
  });

  const searchGigs = (query: string, category?: GigCategory | 'all') => {
    let filtered = gigs.filter(g => g.status === 'open');
    
    if (category && category !== 'all') {
      filtered = filtered.filter(g => g.category === category);
    }
    
    if (query.trim()) {
      const lowerQuery = query.toLowerCase();
      filtered = filtered.filter(g => 
        g.title.toLowerCase().includes(lowerQuery) || 
        g.description.toLowerCase().includes(lowerQuery)
      );
    }
    
    return filtered;
  };

  const getUserGigs = (userId: string) => {
    return gigs.filter(g => g.owner_id === userId);
  };

  return {
    gigs,
    isLoading,
    createGig: createGigMutation.mutateAsync,
    completeGig: completeGigMutation.mutateAsync,
    searchGigs,
    getUserGigs,
  };
}

export function useBids(gigId?: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: bids = [], isLoading } = useQuery({
    queryKey: ['bids', gigId],
    queryFn: async () => {
      // Get bids
      let query = supabase
        .from('bids')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (gigId) {
        query = query.eq('gig_id', gigId);
      }
      
      const { data: bidsData, error } = await query;
      if (error) throw error;
      
      // Get freelancer profiles
      const freelancerIds = [...new Set(bidsData.map(b => b.freelancer_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, name')
        .in('user_id', freelancerIds);
      
      const profileMap = new Map(profiles?.map(p => [p.user_id, p.name]) || []);
      
      return bidsData.map(b => ({
        ...b,
        freelancer_name: profileMap.get(b.freelancer_id) || 'Unknown',
      })) as Bid[];
    },
    enabled: !!gigId || gigId === undefined,
  });

  const submitBidMutation = useMutation({
    mutationFn: async ({ gigId, message, price }: { gigId: string; message: string; price: number }) => {
      if (!user) throw new Error('Must be logged in');
      
      const { data, error } = await supabase
        .from('bids')
        .insert({
          gig_id: gigId,
          freelancer_id: user.id,
          message,
          price,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bids'] });
    },
  });

  const hireBidMutation = useMutation({
    mutationFn: async ({ bidId, gigId, freelancerId, freelancerName, gigTitle }: { 
      bidId: string; 
      gigId: string; 
      freelancerId: string;
      freelancerName: string;
      gigTitle: string;
    }) => {
      // Update the hired bid to accepted
      const { error: bidError } = await supabase
        .from('bids')
        .update({ status: 'accepted' })
        .eq('id', bidId);
      
      if (bidError) throw bidError;

      // Reject all other pending bids for this gig
      await supabase
        .from('bids')
        .update({ status: 'rejected' })
        .eq('gig_id', gigId)
        .neq('id', bidId)
        .eq('status', 'pending');

      // Update gig status
      const { error: gigError } = await supabase
        .from('gigs')
        .update({ 
          status: 'in_progress',
          hired_freelancer_id: freelancerId,
        })
        .eq('id', gigId);
      
      if (gigError) throw gigError;

      // Create notification for the hired freelancer
      await supabase
        .from('notifications')
        .insert({
          user_id: freelancerId,
          type: 'hired',
          title: '🎉 Congratulations! You\'ve been hired!',
          message: `You've been hired for the gig: "${gigTitle}"`,
          data: { gig_id: gigId, bid_id: bidId },
        });

      return { bidId, gigId };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bids'] });
      queryClient.invalidateQueries({ queryKey: ['gigs'] });
      toast({
        title: 'Freelancer hired!',
        description: 'The freelancer has been notified and other bids have been rejected.',
      });
    },
  });

  const getUserBids = (userId: string) => {
    return bids.filter(b => b.freelancer_id === userId);
  };

  return {
    bids,
    isLoading,
    submitBid: submitBidMutation.mutateAsync,
    hireBid: hireBidMutation.mutateAsync,
    getUserBids,
  };
}

export function useUserBids() {
  const { user } = useAuth();

  const { data: bids = [], isLoading } = useQuery({
    queryKey: ['user-bids', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data: bidsData, error } = await supabase
        .from('bids')
        .select('*')
        .eq('freelancer_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Get gig details
      const gigIds = [...new Set(bidsData.map(b => b.gig_id))];
      const { data: gigs } = await supabase
        .from('gigs')
        .select('id, title, budget, status')
        .in('id', gigIds);
      
      const gigMap = new Map(gigs?.map(g => [g.id, g]) || []);
      
      return bidsData.map(b => ({
        ...b,
        gig: gigMap.get(b.gig_id),
      }));
    },
    enabled: !!user,
  });

  return { bids, isLoading };
}
