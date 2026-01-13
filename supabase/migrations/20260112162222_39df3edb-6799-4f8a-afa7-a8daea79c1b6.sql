-- Add foreign key constraints for proper joins
ALTER TABLE public.gigs 
ADD CONSTRAINT gigs_owner_id_fkey 
FOREIGN KEY (owner_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;

ALTER TABLE public.gigs 
ADD CONSTRAINT gigs_hired_freelancer_id_fkey 
FOREIGN KEY (hired_freelancer_id) REFERENCES public.profiles(user_id) ON DELETE SET NULL;

ALTER TABLE public.bids 
ADD CONSTRAINT bids_freelancer_id_fkey 
FOREIGN KEY (freelancer_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;

ALTER TABLE public.reviews 
ADD CONSTRAINT reviews_reviewer_id_fkey 
FOREIGN KEY (reviewer_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;

ALTER TABLE public.reviews 
ADD CONSTRAINT reviews_reviewee_id_fkey 
FOREIGN KEY (reviewee_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;

ALTER TABLE public.notifications 
ADD CONSTRAINT notifications_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;