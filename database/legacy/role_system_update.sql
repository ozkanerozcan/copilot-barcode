-- =============================================
-- ROLE SYSTEM UPDATE
-- =============================================
-- Changes:
-- 1. Replace is_admin boolean with role enum (admin, supervisor, operator)
-- 2. Add user_stations junction table for many-to-many relationship
-- 3. Protect admin account from deletion
-- 4. Auto-assign all stations to admin/supervisor
-- =============================================

-- Step 1: Create role enum type
CREATE TYPE user_role AS ENUM ('admin', 'supervisor', 'operator');

-- Step 2: Create user_stations junction table for many-to-many relationship
CREATE TABLE IF NOT EXISTS user_stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, station_id)
);

-- Create indexes for better performance
CREATE INDEX idx_user_stations_user ON user_stations(user_id);
CREATE INDEX idx_user_stations_station ON user_stations(station_id);

-- Step 3: Add new role column to user_profiles
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS role user_role DEFAULT 'operator';

-- Step 4: Migrate existing data (is_admin=true -> role='admin', is_admin=false -> role='operator')
UPDATE user_profiles SET role = 'admin' WHERE is_admin = TRUE;
UPDATE user_profiles SET role = 'operator' WHERE is_admin = FALSE;

-- Step 5: Migrate station assignments to user_stations table
INSERT INTO user_stations (user_id, station_id)
SELECT id, station FROM user_profiles 
WHERE station IS NOT NULL
ON CONFLICT (user_id, station_id) DO NOTHING;

-- Step 6: Add is_protected column to prevent admin deletion
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS is_protected BOOLEAN DEFAULT FALSE;

-- Mark the first admin account as protected
UPDATE user_profiles 
SET is_protected = TRUE 
WHERE id = (
  SELECT id FROM user_profiles 
  WHERE role = 'admin' 
  ORDER BY created_at ASC 
  LIMIT 1
);

-- Step 7: Drop old policies that depend on is_admin column
DROP POLICY IF EXISTS "Admins can insert stations" ON stations;
DROP POLICY IF EXISTS "Admins can update stations" ON stations;
DROP POLICY IF EXISTS "Admins can delete stations" ON stations;
DROP POLICY IF EXISTS "allow_update_for_own_or_admin" ON user_profiles;
DROP POLICY IF EXISTS "allow_delete_for_admin" ON user_profiles;
DROP POLICY IF EXISTS "Users can view profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can insert profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can update profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can delete profiles" ON user_profiles;

-- Step 8: Drop old is_admin column and station column (after removing dependencies)
ALTER TABLE user_profiles DROP COLUMN IF EXISTS is_admin;
ALTER TABLE user_profiles DROP COLUMN IF EXISTS station;

-- Step 9: Update triggers and functions

-- Function to auto-assign all stations to admin/supervisor
CREATE OR REPLACE FUNCTION assign_all_stations_to_privileged_users()
RETURNS TRIGGER AS $$
BEGIN
  -- If user is admin or supervisor, assign all stations
  IF NEW.role IN ('admin', 'supervisor') THEN
    INSERT INTO user_stations (user_id, station_id)
    SELECT NEW.id, s.id FROM stations s
    ON CONFLICT (user_id, station_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-assign stations when role is set to admin/supervisor
DROP TRIGGER IF EXISTS assign_stations_on_role_change ON user_profiles;
CREATE TRIGGER assign_stations_on_role_change
AFTER INSERT OR UPDATE OF role ON user_profiles
FOR EACH ROW
WHEN (NEW.role IN ('admin', 'supervisor'))
EXECUTE FUNCTION assign_all_stations_to_privileged_users();

-- Function to auto-assign new station to all admin/supervisor users
CREATE OR REPLACE FUNCTION assign_new_station_to_privileged_users()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_stations (user_id, station_id)
  SELECT up.id, NEW.id 
  FROM user_profiles up 
  WHERE up.role IN ('admin', 'supervisor')
  ON CONFLICT (user_id, station_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-assign station when new station is created
DROP TRIGGER IF EXISTS assign_station_on_creation ON stations;
CREATE TRIGGER assign_station_on_creation
AFTER INSERT ON stations
FOR EACH ROW
EXECUTE FUNCTION assign_new_station_to_privileged_users();

-- Function to prevent deletion of protected users
CREATE OR REPLACE FUNCTION prevent_protected_user_deletion()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.is_protected = TRUE THEN
    RAISE EXCEPTION 'Cannot delete protected admin user';
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Trigger to prevent protected user deletion
DROP TRIGGER IF EXISTS prevent_protected_deletion ON user_profiles;
CREATE TRIGGER prevent_protected_deletion
BEFORE DELETE ON user_profiles
FOR EACH ROW
EXECUTE FUNCTION prevent_protected_user_deletion();

-- Function to prevent role escalation
CREATE OR REPLACE FUNCTION prevent_role_escalation()
RETURNS TRIGGER AS $$
DECLARE
  current_user_role user_role;
BEGIN
  -- Get the role of the user making the change
  SELECT role INTO current_user_role 
  FROM user_profiles 
  WHERE id = auth.uid();
  
  -- If user is updating their own profile
  IF NEW.id = auth.uid() THEN
    -- Users cannot change their own role
    IF NEW.role != OLD.role THEN
      RAISE EXCEPTION 'You cannot change your own role';
    END IF;
  -- If user is admin or supervisor updating another user
  ELSIF current_user_role IN ('admin', 'supervisor') THEN
    -- Allow role changes
    RETURN NEW;
  ELSE
    -- Non-privileged users cannot update other users
    RAISE EXCEPTION 'You do not have permission to update this user';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to prevent role escalation
DROP TRIGGER IF EXISTS check_role_escalation ON user_profiles;
CREATE TRIGGER check_role_escalation
BEFORE UPDATE ON user_profiles
FOR EACH ROW
EXECUTE FUNCTION prevent_role_escalation();

-- Update the handle_new_user function to use role instead of is_admin
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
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
    INSERT INTO public.user_profiles (id, username, full_name, role, is_active)
    VALUES (
      NEW.id,
      split_part(NEW.email, '@', 1) || '_' || substring(NEW.id::text, 1, 8),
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
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 10: Create new RLS Policies with role enum

-- Users can view their own profile or if they are admin/supervisor
CREATE POLICY "Users can view profiles"
ON user_profiles FOR SELECT
USING (
  auth.uid() = id OR
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

-- Only admin and supervisor can insert profiles
CREATE POLICY "Privileged users can insert profiles"
ON user_profiles FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

-- Users can update their own profile; admin/supervisor can update any profile
CREATE POLICY "Users can update profiles"
ON user_profiles FOR UPDATE
USING (
  auth.uid() = id OR
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

-- Only admin and supervisor can delete profiles (but not protected ones)
CREATE POLICY "Privileged users can delete profiles"
ON user_profiles FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

-- RLS Policies for user_stations table
ALTER TABLE user_stations ENABLE ROW LEVEL SECURITY;

-- Users can view their own station assignments or if they are admin/supervisor
CREATE POLICY "Users can view station assignments"
ON user_stations FOR SELECT
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

-- Only admin and supervisor can insert station assignments
CREATE POLICY "Privileged users can insert station assignments"
ON user_stations FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

-- Only admin and supervisor can delete station assignments
CREATE POLICY "Privileged users can delete station assignments"
ON user_stations FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

-- Create new stations policies for admin/supervisor
CREATE POLICY "Privileged users can insert stations"
ON stations FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

CREATE POLICY "Privileged users can update stations"
ON stations FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

CREATE POLICY "Privileged users can delete stations"
ON stations FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

-- Step 11: Create helper view for easier querying
CREATE OR REPLACE VIEW user_profiles_with_stations AS
SELECT 
  up.id,
  up.username,
  up.full_name,
  up.role,
  up.is_active,
  up.is_protected,
  up.created_at,
  up.updated_at,
  COALESCE(
    json_agg(
      json_build_object(
        'id', s.id,
        'name', s.name,
        'description', s.description
      )
    ) FILTER (WHERE s.id IS NOT NULL),
    '[]'
  ) as stations
FROM user_profiles up
LEFT JOIN user_stations us ON up.id = us.user_id
LEFT JOIN stations s ON us.station_id = s.id
GROUP BY up.id, up.username, up.full_name, up.role, up.is_active, up.is_protected, up.created_at, up.updated_at;

-- Grant access to the view
GRANT SELECT ON user_profiles_with_stations TO authenticated;

-- Refresh existing admin/supervisor stations
DO $$
DECLARE
  user_record RECORD;
BEGIN
  FOR user_record IN 
    SELECT id FROM user_profiles WHERE role IN ('admin', 'supervisor')
  LOOP
    INSERT INTO user_stations (user_id, station_id)
    SELECT user_record.id, s.id FROM stations s
    ON CONFLICT (user_id, station_id) DO NOTHING;
  END LOOP;
END $$;

COMMENT ON TABLE user_stations IS 'Junction table for many-to-many relationship between users and stations';
COMMENT ON COLUMN user_profiles.role IS 'User role: admin (full access, protected), supervisor (manage users/stations), operator (basic access)';
COMMENT ON COLUMN user_profiles.is_protected IS 'Protected users cannot be deleted (typically the main admin account)';
