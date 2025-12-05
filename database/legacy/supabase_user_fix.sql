-- =====================================================
-- SUPABASE HOSTED COMPATIBLE USER CREATION FIX
-- =====================================================
-- This script is specifically designed for Supabase SQL editor
-- Run this in your Supabase project SQL Editor

-- Step 1: First, drop the trigger if it exists (Supabase compatible syntax)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Step 2: Drop the function if it exists
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Step 3: Create the corrected function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert into user_profiles table
  INSERT INTO public.user_profiles (id, username, full_name, role, is_active)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'user'),
    true
  );
  
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    -- User profile already exists, just return
    RETURN NEW;
  WHEN OTHERS THEN
    -- Log the error but don't fail the trigger
    RAISE WARNING 'Error creating user profile: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 4: Create the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Step 5: Test the function (optional)
-- This will test if the function works correctly
-- SELECT public.handle_new_user() FROM (SELECT 'test-id' as id, 'test@example.com' as email, '{}'::jsonb as raw_user_meta_data) as test;

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Check if trigger was created
SELECT 
  tgname as trigger_name,
  tgrelid::regclass as table_name,
  tgfoid::regproc as function_name
FROM pg_trigger 
WHERE tgname = 'on_auth_user_created';

-- Check if function was created
SELECT 
  proname as function_name,
  prosrc as source_code
FROM pg_proc 
WHERE proname = 'handle_new_user';

-- Check existing users that might need profiles
SELECT 
  u.id,
  u.email,
  up.id as profile_id,
  CASE WHEN up.id IS NULL THEN 'NEEDS PROFILE' ELSE 'HAS PROFILE' END as status
FROM auth.users u
LEFT JOIN public.user_profiles up ON u.id = up.id
ORDER BY status DESC, u.email;

-- =====================================================
-- MANUAL PROFILE CREATION (if needed)
-- =====================================================

-- If you have existing users without profiles, run this:
-- INSERT INTO public.user_profiles (id, username, full_name, role, is_active)
-- SELECT 
--   u.id,
--   u.email,
--   u.email,
--   'user',
--   true
-- FROM auth.users u
-- WHERE NOT EXISTS (
--   SELECT 1 FROM public.user_profiles up WHERE up.id = u.id
-- );

-- =====================================================
-- COMPLETED
-- =====================================================
-- After running this script:
-- 1. Test user registration
-- 2. Check if new users appear in user_profiles table
-- 3. Verify the trigger is working by checking the verification queries above