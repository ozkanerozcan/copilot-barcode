-- Add is_active field to user_profiles table
-- This field determines if a user can login to the system
-- New registrations will be inactive by default and require admin activation

ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT FALSE;

-- Update existing users to be active
UPDATE user_profiles 
SET is_active = TRUE 
WHERE is_active IS NULL OR is_active = FALSE;

-- Update the handle_new_user function to set is_active to false for new registrations
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, username, full_name, is_admin, is_active)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'username',
      split_part(NEW.email, '@', 1)
    ),
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      split_part(NEW.email, '@', 1)
    ),
    COALESCE(
      (NEW.raw_user_meta_data->>'is_admin')::boolean,
      FALSE
    ),
    FALSE  -- New users are inactive by default
  );
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    -- If username already exists, append user id
    INSERT INTO public.user_profiles (id, username, full_name, is_admin, is_active)
    VALUES (
      NEW.id,
      split_part(NEW.email, '@', 1) || '_' || substring(NEW.id::text, 1, 8),
      COALESCE(
        NEW.raw_user_meta_data->>'full_name',
        split_part(NEW.email, '@', 1)
      ),
      COALESCE(
        (NEW.raw_user_meta_data->>'is_admin')::boolean,
        FALSE
      ),
      FALSE  -- New users are inactive by default
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create index for faster queries on is_active
CREATE INDEX IF NOT EXISTS idx_user_profiles_is_active ON user_profiles(is_active);

-- Comment on the column
COMMENT ON COLUMN user_profiles.is_active IS 'Determines if user can login. New registrations are inactive and require admin activation.';
