-- Add deadline and required_skills columns to gigs table
ALTER TABLE public.gigs 
ADD COLUMN deadline timestamp with time zone DEFAULT NULL,
ADD COLUMN required_skills text[] DEFAULT '{}'::text[];

-- Update existing gigs with sample deadlines (7-30 days from now)
UPDATE public.gigs SET 
  deadline = now() + (floor(random() * 24 + 7) || ' days')::interval,
  required_skills = CASE 
    WHEN category = 'web-development' THEN ARRAY['React', 'TypeScript', 'CSS', 'JavaScript']
    WHEN category = 'mobile-development' THEN ARRAY['React Native', 'Flutter', 'iOS', 'Android']
    WHEN category = 'backend' THEN ARRAY['Node.js', 'Python', 'PostgreSQL', 'API Design']
    WHEN category = 'design' THEN ARRAY['Figma', 'UI/UX', 'Photoshop', 'Illustrator']
    WHEN category = 'data-science' THEN ARRAY['Python', 'Machine Learning', 'SQL', 'TensorFlow']
    WHEN category = 'devops' THEN ARRAY['Docker', 'Kubernetes', 'AWS', 'CI/CD']
    ELSE ARRAY['Communication', 'Problem Solving']
  END
WHERE deadline IS NULL;