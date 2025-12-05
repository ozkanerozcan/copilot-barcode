-- ================================================
-- TRIGGER FIX - Station ve is_admin desteği
-- ================================================

-- Improved trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (id, username, full_name, station, is_admin)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', SPLIT_PART(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    -- Station ID'yi UUID'ye çevir
    CASE 
      WHEN NEW.raw_user_meta_data->>'station' IS NOT NULL 
        AND NEW.raw_user_meta_data->>'station' != '' 
      THEN (NEW.raw_user_meta_data->>'station')::uuid
      ELSE NULL
    END,
    -- is_admin boolean'a çevir
    COALESCE((NEW.raw_user_meta_data->>'is_admin')::boolean, false)
  )
  ON CONFLICT (id) DO UPDATE SET
    username = COALESCE(EXCLUDED.username, user_profiles.username),
    full_name = COALESCE(EXCLUDED.full_name, user_profiles.full_name),
    station = COALESCE(EXCLUDED.station, user_profiles.station),
    is_admin = COALESCE(EXCLUDED.is_admin, user_profiles.is_admin);
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail user creation
    RAISE WARNING 'Error in handle_new_user: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Verify trigger exists
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';
