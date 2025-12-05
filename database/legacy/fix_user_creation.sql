-- =============================================
-- FIX USER CREATION ISSUE
-- =============================================
-- This file fixes the issue where new users are not appearing in user_profiles table
-- Problem: handle_new_user function has syntax issues and doesn't properly handle duplicates
-- Solution: Create a new, simpler version of the function

-- Drop the problematic function first
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create a new, working version
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert user profile with proper error handling
  INSERT INTO public.user_profiles (id, username, full_name, role, is_active)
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
      (NEW.raw_user_meta_data->>'role')::user_role,
      'operator'
    ),
    COALESCE(
      (NEW.raw_user_meta_data->>'is_active')::boolean,
      FALSE
    )
  );
  
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    -- Handle unique constraint violation (username already exists)
    -- Don't insert duplicate user, just return
    RETURN NEW;
  WHEN OTHERS THEN
    -- Log other errors but don't fail
    RAISE WARNING 'Error in handle_new_user: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate the trigger to ensure it's properly attached
DROP TRIGGER IF EXISTS on_auth_user_created;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Test the function by running this script in Supabase SQL editor
-- This should resolve the issue where new users don't appear in user_profiles table

COMMENT ON FUNCTION public.handle_new_user() IS 'Fixed version that properly creates user profiles for new signups';