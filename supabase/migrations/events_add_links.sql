-- Add links array to events for external references
ALTER TABLE public.events
ADD COLUMN IF NOT EXISTS links TEXT[] DEFAULT '{}'::text[];

