-- Users table RLS policies
-- Ensure authenticated users can manage their own profile row

-- Enable RLS (safe if already enabled)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Allow selecting own user row
CREATE POLICY "Users can select their own profile"
ON public.users
FOR SELECT
USING (auth.uid() = id);

-- Allow inserting a row for themselves (id must match auth.uid)
CREATE POLICY "Users can insert their own profile"
ON public.users
FOR INSERT
WITH CHECK (auth.uid() = id);

-- Allow updating own row
CREATE POLICY "Users can update their own profile"
ON public.users
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Optional: allow deleting own row
CREATE POLICY "Users can delete their own profile"
ON public.users
FOR DELETE
USING (auth.uid() = id);

