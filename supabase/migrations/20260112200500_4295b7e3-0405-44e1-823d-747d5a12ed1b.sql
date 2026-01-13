-- Add category column to gigs table
ALTER TABLE public.gigs ADD COLUMN category text NOT NULL DEFAULT 'other';

-- Update existing gigs with varied categories
UPDATE public.gigs SET category = 'web-development' WHERE title ILIKE '%web%' OR title ILIKE '%react%' OR title ILIKE '%frontend%';
UPDATE public.gigs SET category = 'mobile-development' WHERE title ILIKE '%mobile%' OR title ILIKE '%app%' OR title ILIKE '%flutter%';
UPDATE public.gigs SET category = 'backend' WHERE title ILIKE '%api%' OR title ILIKE '%backend%' OR title ILIKE '%node%';
UPDATE public.gigs SET category = 'design' WHERE title ILIKE '%design%' OR title ILIKE '%ui%' OR title ILIKE '%ux%';
UPDATE public.gigs SET category = 'data-science' WHERE title ILIKE '%data%' OR title ILIKE '%ml%' OR title ILIKE '%python%';
UPDATE public.gigs SET category = 'devops' WHERE title ILIKE '%devops%' OR title ILIKE '%aws%' OR title ILIKE '%cloud%';