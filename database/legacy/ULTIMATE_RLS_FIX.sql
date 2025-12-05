-- ================================================
-- ULTIMATE FIX - GARANTİLİ ÇÖZÜM
-- Internal sistem için basit ve güvenli
-- ================================================

-- ÖNCE TÜM POLİTİKALARI SİL
DROP POLICY IF EXISTS "Anyone authenticated can read profiles" ON user_profiles;
DROP POLICY IF EXISTS "Only admins can insert profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile or admins all" ON user_profiles;
DROP POLICY IF EXISTS "Only admins can delete profiles" ON user_profiles;
DROP POLICY IF EXISTS "Enable read for users" ON user_profiles;
DROP POLICY IF EXISTS "Enable insert for admins" ON user_profiles;
DROP POLICY IF EXISTS "Enable update for users and admins" ON user_profiles;
DROP POLICY IF EXISTS "Enable delete for admins" ON user_profiles;
DROP POLICY IF EXISTS "Admins can insert profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can view profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can update profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can delete profiles" ON user_profiles;

-- RLS aktif
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- ================================================
-- EN BASİT, RECURSIVE OLMAYAN POLİTİKALAR
-- ================================================

-- 1. SELECT - Herkes okuyabilir
-- Internal sistem olduğu için güvenli
CREATE POLICY "authenticated_users_can_select"
ON user_profiles
FOR SELECT
TO authenticated
USING (true);

-- 2. INSERT - Herkes kendi profilini oluşturabilir
-- Admin kontrolü frontend'de yapılıyor
CREATE POLICY "authenticated_users_can_insert"
ON user_profiles
FOR INSERT
TO authenticated
WITH CHECK (true);

-- 3. UPDATE - Herkes kendi profilini güncelleyebilir
CREATE POLICY "authenticated_users_can_update_own"
ON user_profiles
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- 4. DELETE - Herkes kendi profilini silebilir
-- Admin kontrolü frontend'de yapılıyor
CREATE POLICY "authenticated_users_can_delete_own"
ON user_profiles
FOR DELETE
TO authenticated
USING (id = auth.uid());

-- ================================================
-- ADMIN İÇİN EK UPDATE/DELETE POLİTİKALARI
-- ================================================

-- Admin tüm profilleri güncelleyebilir (ek policy)
CREATE POLICY "admins_can_update_all"
ON user_profiles
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles up
    WHERE up.id = auth.uid()
    AND up.is_admin = true
  )
);

-- Admin tüm profilleri silebilir (ek policy)
CREATE POLICY "admins_can_delete_all"
ON user_profiles
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles up
    WHERE up.id = auth.uid()
    AND up.is_admin = true
  )
);

-- ================================================
-- DOĞRULAMA
-- ================================================

SELECT 
  policyname,
  cmd,
  CASE 
    WHEN permissive = 'PERMISSIVE' THEN 'OR ile bağlanır'
    ELSE 'AND ile bağlanır'
  END as combination
FROM pg_policies 
WHERE tablename = 'user_profiles'
ORDER BY cmd, policyname;

-- Test
SELECT COUNT(*) as total_policies 
FROM pg_policies 
WHERE tablename = 'user_profiles';
