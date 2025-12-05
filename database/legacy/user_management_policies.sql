-- ================================================
-- USER PROFILES RLS POLICIES
-- Frontend'den kullanıcı yönetimi için gerekli politikalar
-- ================================================

-- Önce mevcut politikaları temizle
DROP POLICY IF EXISTS "Admins can insert user profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can update profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can delete profiles" ON user_profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON user_profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON user_profiles;

-- RLS'yi etkinleştir
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- 1. SELECT Policy - Herkes kendi profilini görebilir VEYA admin tüm profilleri görebilir
CREATE POLICY "Users can view profiles"
ON user_profiles
FOR SELECT
TO authenticated
USING (
  id = auth.uid() OR 
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND is_admin = true
  )
);

-- 2. INSERT Policy - Admin kullanıcılar yeni profil oluşturabilir
CREATE POLICY "Admins can insert user profiles"
ON user_profiles
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND is_admin = true
  )
);

-- 3. UPDATE Policy - Admin kullanıcılar profilleri güncelleyebilir VEYA kullanıcı kendi profilini güncelleyebilir
CREATE POLICY "Users can update profiles"
ON user_profiles
FOR UPDATE
TO authenticated
USING (
  id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND is_admin = true
  )
);

-- 4. DELETE Policy - Sadece admin kullanıcılar profil silebilir
CREATE POLICY "Admins can delete profiles"
ON user_profiles
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND is_admin = true
  )
);

-- ================================================
-- OTOMATIK PROFIL OLUŞTURMA (OPSIYONEL)
-- Yeni kullanıcı oluşturulduğunda otomatik profil oluşturur
-- ================================================

-- Function: Yeni kullanıcı için profil oluştur
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (id, username, full_name, station, is_admin)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', SPLIT_PART(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE((NEW.raw_user_meta_data->>'station')::uuid, NULL),
    COALESCE((NEW.raw_user_meta_data->>'is_admin')::boolean, false)
  );
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    -- Profil zaten varsa, hata vermeden devam et
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: Auth user oluşturulduğunda çalış
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ================================================
-- STATIONS TABLE RLS POLICIES (Eğer varsa)
-- ================================================

-- RLS'yi etkinleştir
ALTER TABLE stations ENABLE ROW LEVEL SECURITY;

-- Herkes stations'ları görebilir (dropdown için gerekli)
DROP POLICY IF EXISTS "Anyone can view stations" ON stations;
DROP POLICY IF EXISTS "Enable read access for all users" ON stations;
CREATE POLICY "Anyone can view stations"
ON stations
FOR SELECT
TO authenticated
USING (true);

-- Admin kullanıcılar station oluşturabilir
DROP POLICY IF EXISTS "Admins can insert stations" ON stations;
CREATE POLICY "Admins can insert stations"
ON stations
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND is_admin = true
  )
);

-- Admin kullanıcılar station güncelleyebilir
DROP POLICY IF EXISTS "Admins can update stations" ON stations;
CREATE POLICY "Admins can update stations"
ON stations
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND is_admin = true
  )
);

-- Admin kullanıcılar station silebilir
DROP POLICY IF EXISTS "Admins can delete stations" ON stations;
CREATE POLICY "Admins can delete stations"
ON stations
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND is_admin = true
  )
);

-- ================================================
-- VERIFICATION QUERIES
-- Politikaları kontrol etmek için
-- ================================================

-- User Profiles politikalarını listele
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
ORDER BY policyname;

-- Stations politikalarını listele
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
WHERE tablename = 'stations'
ORDER BY policyname;

-- Trigger'ı kontrol et
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';

-- ================================================
-- NOTLAR
-- ================================================

/*
1. Bu SQL'i Supabase SQL Editor'de çalıştırın
2. Email confirmation'ı kapatmayı unutmayın (Authentication > Settings)
3. Trigger kullanırsanız, frontend'de manuel profil oluşturma kodunu kaldırabilirsiniz
4. Trigger kullanmazsanız, frontend kodu mevcut haliyle çalışacaktır

ÖNEMLİ: 
- SELECT policy'de çakışma olmaması için tek bir policy kullanıldı
- Her kullanıcı kendi profilini görebilir
- Admin kullanıcılar tüm profilleri görebilir
*/

