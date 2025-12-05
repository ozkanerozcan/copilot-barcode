-- Hızlı Çözüm: is_active kolonu ekle ve RLS düzelt
-- Supabase SQL Editor'de çalıştırın

-- 1. is_active kolonunu ekle
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

-- 2. Mevcut kullanıcıları aktif yap
UPDATE user_profiles 
SET is_active = TRUE 
WHERE is_active IS NULL;

-- 3. role kolonunu ekle (eğer yoksa)
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'operator';

-- 4. Mevcut adminlerin role'ünü güncelle
UPDATE user_profiles 
SET role = 'admin' 
WHERE is_admin = TRUE AND role IS NULL;

-- 5. Index ekle (performans için)
CREATE INDEX IF NOT EXISTS idx_user_profiles_is_active ON user_profiles(is_active);
CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON user_profiles(username);

-- 6. Kontrol et
SELECT 
  id, 
  username, 
  is_admin, 
  is_active, 
  role,
  created_at 
FROM user_profiles 
ORDER BY created_at DESC;

-- Başarılı! ✅
