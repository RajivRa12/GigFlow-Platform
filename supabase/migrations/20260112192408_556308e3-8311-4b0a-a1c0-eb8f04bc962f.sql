-- Create messages table for direct messaging between users
CREATE TABLE public.messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  gig_id UUID REFERENCES public.gigs(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for faster message queries
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_receiver ON public.messages(receiver_id);
CREATE INDEX idx_messages_gig ON public.messages(gig_id);
CREATE INDEX idx_messages_created ON public.messages(created_at DESC);

-- Enable RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Users can view messages they sent or received
CREATE POLICY "Users can view their own messages"
ON public.messages
FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Users can send messages (insert)
CREATE POLICY "Users can send messages"
ON public.messages
FOR INSERT
WITH CHECK (auth.uid() = sender_id);

-- Users can mark messages as read if they are the receiver
CREATE POLICY "Users can update messages they received"
ON public.messages
FOR UPDATE
USING (auth.uid() = receiver_id);

-- Users can delete their own sent messages
CREATE POLICY "Users can delete their own messages"
ON public.messages
FOR DELETE
USING (auth.uid() = sender_id);

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- Create a function to delete user and all associated data
CREATE OR REPLACE FUNCTION public.delete_user_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_uuid UUID;
BEGIN
  user_uuid := auth.uid();
  
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  -- Delete user's notifications
  DELETE FROM public.notifications WHERE user_id = user_uuid;
  
  -- Delete user's reviews (as reviewer)
  DELETE FROM public.reviews WHERE reviewer_id = user_uuid;
  
  -- Delete reviews about the user
  DELETE FROM public.reviews WHERE reviewee_id = user_uuid;
  
  -- Delete user's bids
  DELETE FROM public.bids WHERE freelancer_id = user_uuid;
  
  -- Delete bids on user's gigs
  DELETE FROM public.bids WHERE gig_id IN (SELECT id FROM public.gigs WHERE owner_id = user_uuid);
  
  -- Delete user's gigs
  DELETE FROM public.gigs WHERE owner_id = user_uuid;
  
  -- Delete user's messages
  DELETE FROM public.messages WHERE sender_id = user_uuid OR receiver_id = user_uuid;
  
  -- Delete user's profile
  DELETE FROM public.profiles WHERE user_id = user_uuid;
  
  -- Delete the auth user (this will cascade to remaining data)
  -- Note: This needs to be done via auth.users which requires service role
END;
$$;