-- =============================================
-- SIMPLE USER CREATION FIX
-- =============================================
-- This script provides a minimal fix for the user creation issue
-- Compatible with PostgreSQL 12+ and Supabase

-- Step 1: Create a simple trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Simple insert without complex error handling
  INSERT INTO public.user_profiles (id, username, full_name, role, is_active)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE((NEW.raw_user_meta_data->>'role')::text, 'operator'),
    FALSE
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 2: Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created;

-- Step 3: Create the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Step 4: Test the function (optional)
-- SELECT * FROM public.user_profiles WHERE username = 'testuser';

-- Instructions:
-- 1. Run this script in Supabase SQL Editor
-- 2. Try creating a new user through the registration form
-- 3. Check if the user appears in public.user_profiles table

-- This should resolve the issue where new users are not appearing in user_profiles table