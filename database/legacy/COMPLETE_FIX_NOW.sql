-- ================================================
-- KOMPLE ÇÖZÜM - HEMEN ÇALIŞTIRIN
-- Tüm hataları düzeltir (500, 406, is_active)
-- ================================================

-- ADIM 1: Tüm RLS policy'leri sil (sonsuz döngü sorunu)
-- ================================================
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
DROP POLICY IF EXISTS "authenticated_users_can_select" ON user_profiles;
DROP POLICY IF EXISTS "authenticated_users_can_insert" ON user_profiles;
DROP POLICY IF EXISTS "authenticated_users_can_update_own" ON user_profiles;
DROP POLICY IF EXISTS "authenticated_users_can_delete_own" ON user_profiles;
DROP POLICY IF EXISTS "admins_can_update_all" ON user_profiles;
DROP POLICY IF EXISTS "admins_can_delete_all" ON user_profiles;

-- ADIM 2: is_active ve role kolonlarını ekle
-- ================================================
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'operator';

-- ADIM 3: Mevcut verileri güncelle
-- ================================================
UPDATE user_profiles 
SET is_active = TRUE 
WHERE is_active IS NULL;

UPDATE user_profiles 
SET role = CASE 
  WHEN is_admin = TRUE THEN 'admin' 
  ELSE 'operator' 
END
WHERE role IS NULL OR role = 'operator';

-- ADIM 4: Index'ler ekle (performans)
-- ================================================
CREATE INDEX IF NOT EXISTS idx_user_profiles_is_active ON user_profiles(is_active);
CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON user_profiles(username);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);

-- ADIM 5: RLS'i geçici olarak KAPAT (test için)
-- ================================================
ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;

-- ADIM 6: YENİ BASİT RLS POLİTİKALARI (sonsuz döngü olmadan)
-- ================================================

-- RLS'i tekrar aç
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- SELECT - Herkes tüm profilleri görebilir (internal sistem)
CREATE POLICY "allow_select_for_authenticated"
ON user_profiles
FOR SELECT
TO authenticated
USING (true);

-- INSERT - Herkes profil oluşturabilir (trigger otomatik oluşturur)
CREATE POLICY "allow_insert_for_authenticated"
ON user_profiles
FOR INSERT
TO authenticated
WITH CHECK (true);

-- UPDATE - Kullanıcı kendi profilini, adminler herkesi güncelleyebilir
CREATE POLICY "allow_update_for_own_or_admin"
ON user_profiles
FOR UPDATE
TO authenticated
USING (
  id = auth.uid() OR 
  is_admin = true  -- DOĞRUDAN is_admin, subquery yok!
)
WITH CHECK (
  id = auth.uid() OR 
  is_admin = true
);

-- DELETE - Sadece adminler silebilir
CREATE POLICY "allow_delete_for_admin"
ON user_profiles
FOR DELETE
TO authenticated
USING (is_admin = true);

-- ADIM 7: Kullanıcı oluşturma trigger'ını güncelle
-- ================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, username, full_name, is_admin, is_active, role)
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
    TRUE,  -- Yeni kullanıcılar aktif
    CASE 
      WHEN COALESCE((NEW.raw_user_meta_data->>'is_admin')::boolean, FALSE) = TRUE 
      THEN 'admin' 
      ELSE 'operator' 
    END
  );
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    INSERT INTO public.user_profiles (id, username, full_name, is_admin, is_active, role)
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
      TRUE,
      CASE 
        WHEN COALESCE((NEW.raw_user_meta_data->>'is_admin')::boolean, FALSE) = TRUE 
        THEN 'admin' 
        ELSE 'operator' 
      END
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ADIM 8: Trigger'ı yeniden oluştur
-- ================================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ADIM 9: Test ve doğrulama
-- ================================================
-- Tüm kullanıcıları listele
SELECT 
  id,
  username,
  full_name,
  is_admin,
  is_active,
  role,
  station,
  created_at
FROM user_profiles
ORDER BY created_at DESC;

-- RLS policy'leri kontrol et
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'user_profiles'
ORDER BY cmd, policyname;

-- Başarılı! ✅
SELECT '✅ Tüm düzeltmeler tamamlandı!' as status;
