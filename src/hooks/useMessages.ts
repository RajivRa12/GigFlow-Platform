import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  gig_id: string | null;
  content: string;
  read: boolean;
  created_at: string;
  sender_name?: string;
  receiver_name?: string;
  gig_title?: string;
}

export interface Conversation {
  partner_id: string;
  partner_name: string;
  last_message: string;
  last_message_at: string;
  unread_count: number;
  gig_id?: string;
  gig_title?: string;
}

export function useConversations() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['conversations', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(name),
          receiver:profiles!messages_receiver_id_fkey(name),
          gig:gigs(title)
        `)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Group messages by conversation partner
      const conversationMap = new Map<string, Conversation>();
      
      data?.forEach((msg: any) => {
        const partnerId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
        const partnerName = msg.sender_id === user.id 
          ? msg.receiver?.name 
          : msg.sender?.name;
        
        if (!conversationMap.has(partnerId)) {
          conversationMap.set(partnerId, {
            partner_id: partnerId,
            partner_name: partnerName || 'Unknown',
            last_message: msg.content,
            last_message_at: msg.created_at,
            unread_count: 0,
            gig_id: msg.gig_id,
            gig_title: msg.gig?.title,
          });
        }
        
        if (!msg.read && msg.receiver_id === user.id) {
          const conv = conversationMap.get(partnerId)!;
          conv.unread_count++;
        }
      });

      return Array.from(conversationMap.values());
    },
    enabled: !!user,
  });

  // Subscribe to realtime updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('messages-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['conversations', user.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  return { conversations, isLoading };
}

export function useDirectMessages(partnerId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages', user?.id, partnerId],
    queryFn: async () => {
      if (!user || !partnerId) return [];

      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(name),
          receiver:profiles!messages_receiver_id_fkey(name)
        `)
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true });

      if (error) throw error;

      return data?.map((msg: any) => ({
        ...msg,
        sender_name: msg.sender?.name,
        receiver_name: msg.receiver?.name,
      })) as Message[];
    },
    enabled: !!user && !!partnerId,
  });

  // Mark messages as read
  useEffect(() => {
    if (!user || !partnerId || messages.length === 0) return;

    const unreadMessages = messages.filter(m => !m.read && m.receiver_id === user.id);
    if (unreadMessages.length === 0) return;

    supabase
      .from('messages')
      .update({ read: true })
      .in('id', unreadMessages.map(m => m.id))
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ['conversations', user.id] });
      });
  }, [messages, user, partnerId, queryClient]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!user || !partnerId) return;

    const channel = supabase
      .channel(`dm-${partnerId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          const msg = payload.new as any;
          if (
            (msg.sender_id === user.id && msg.receiver_id === partnerId) ||
            (msg.sender_id === partnerId && msg.receiver_id === user.id)
          ) {
            queryClient.invalidateQueries({ queryKey: ['messages', user.id, partnerId] });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, partnerId, queryClient]);

  return { messages, isLoading };
}

export function useSendMessage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      receiverId, 
      content, 
      gigId 
    }: { 
      receiverId: string; 
      content: string; 
      gigId?: string;
    }) => {
      if (!user) throw new Error('Must be logged in');

      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          receiver_id: receiverId,
          content,
          gig_id: gigId || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', user?.id, variables.receiverId] });
      queryClient.invalidateQueries({ queryKey: ['conversations', user?.id] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to send message',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

export function useUnreadCount() {
  const { user } = useAuth();

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-messages', user?.id],
    queryFn: async () => {
      if (!user) return 0;

      const { count, error } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user.id)
        .eq('read', false);

      if (error) throw error;
      return count || 0;
    },
    enabled: !!user,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  return unreadCount;
}
