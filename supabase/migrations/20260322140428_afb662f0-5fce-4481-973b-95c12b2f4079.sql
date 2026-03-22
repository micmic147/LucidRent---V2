ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS onboarding_step text NOT NULL DEFAULT 'pending';

UPDATE public.profiles SET onboarding_step = 'completed' WHERE onboarding_step = 'pending';