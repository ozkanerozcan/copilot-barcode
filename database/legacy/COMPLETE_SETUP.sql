-- ================================================
-- BARCODE TRACKING SYSTEM - COMPLETE DATABASE SETUP
-- ================================================
-- Bu dosya tüm veritabanı yapısını, RLS politikalarını ve 
-- başlangıç verilerini içerir.
-- 
-- Kullanım: Supabase SQL Editor'de çalıştırın
-- Tarih: 2025-11-08
-- ================================================

-- ================================================
-- 1. TABLOLARI OLUŞTUR
-- ================================================

-- Stations Table
CREATE TABLE IF NOT EXISTS public.stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Profiles Table
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT,
  station UUID REFERENCES public.stations(id) ON DELETE SET NULL,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- 2. İNDEKSLER
-- ================================================

-- User Profiles için indeksler
CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON public.user_profiles(username);
CREATE INDEX IF NOT EXISTS idx_user_profiles_is_admin ON public.user_profiles(is_admin);
CREATE INDEX IF NOT EXISTS idx_user_profiles_is_active ON public.user_profiles(is_active);
CREATE INDEX IF NOT EXISTS idx_user_profiles_station ON public.user_profiles(station);

-- Stations için indeksler
CREATE INDEX IF NOT EXISTS idx_stations_name ON public.stations(name);

-- ================================================
-- 3. FONKSİYONLAR
-- ================================================

-- Function: Updated_at timestamp otomatik güncelleme
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function: Email'den username çıkarma
CREATE OR REPLACE FUNCTION public.extract_username_from_email()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.username IS NULL OR NEW.username = '' THEN
    NEW.username := split_part((SELECT email FROM auth.users WHERE id = NEW.id), '@', 1);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function: Yeni kullanıcı için otomatik profil oluşturma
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
    FALSE  -- Yeni kullanıcılar varsayılan olarak pasif
  );
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    -- Username çakışması durumunda ID ekle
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
      FALSE
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================
-- 4. TRIGGER'LAR
-- ================================================

-- User Profiles updated_at trigger
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Stations updated_at trigger
DROP TRIGGER IF EXISTS update_stations_updated_at ON public.stations;
CREATE TRIGGER update_stations_updated_at
  BEFORE UPDATE ON public.stations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- User Profiles username extraction trigger
DROP TRIGGER IF EXISTS set_username_from_email ON public.user_profiles;
CREATE TRIGGER set_username_from_email
  BEFORE INSERT ON public.user_profiles
  FOR EACH ROW
  WHEN (NEW.username IS NULL OR NEW.username = '')
  EXECUTE FUNCTION public.extract_username_from_email();

-- Auth user creation trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ================================================

-- RLS'yi etkinleştir
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stations ENABLE ROW LEVEL SECURITY;

-- ================================================
-- USER_PROFILES RLS POLICIES
-- ================================================

-- SELECT: Kullanıcı kendi profilini VEYA admin tüm profilleri görebilir
DROP POLICY IF EXISTS "Users can view profiles" ON public.user_profiles;
CREATE POLICY "Users can view profiles"
  ON public.user_profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid()
      AND is_admin = TRUE
      AND is_active = TRUE
    )
  );

-- INSERT: Sadece sistem (trigger) yeni profil oluşturabilir
-- Admin manuel oluşturma kaldırıldı
DROP POLICY IF EXISTS "System can insert profiles" ON public.user_profiles;
CREATE POLICY "System can insert profiles"
  ON public.user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id  -- Sadece kendi profili (trigger tarafından)
  );

-- UPDATE: Kullanıcı kendi profilini VEYA admin tüm profilleri güncelleyebilir
-- Ancak sadece aktif kullanıcılar güncelleme yapabilir
DROP POLICY IF EXISTS "Users can update profiles" ON public.user_profiles;
CREATE POLICY "Users can update profiles"
  ON public.user_profiles
  FOR UPDATE
  TO authenticated
  USING (
    (id = auth.uid() AND is_active = TRUE) OR
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid()
      AND is_admin = TRUE
      AND is_active = TRUE
    )
  );

-- DELETE: Sadece aktif admin kullanıcılar profil silebilir
DROP POLICY IF EXISTS "Admins can delete profiles" ON public.user_profiles;
CREATE POLICY "Admins can delete profiles"
  ON public.user_profiles
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid()
      AND is_admin = TRUE
      AND is_active = TRUE
    )
  );

-- ================================================
-- STATIONS RLS POLICIES
-- ================================================

-- SELECT: Tüm aktif kullanıcılar stations'ları görebilir
DROP POLICY IF EXISTS "Users can view stations" ON public.stations;
CREATE POLICY "Users can view stations"
  ON public.stations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid()
      AND is_active = TRUE
    )
  );

-- INSERT: Sadece aktif admin kullanıcılar station oluşturabilir
DROP POLICY IF EXISTS "Admins can insert stations" ON public.stations;
CREATE POLICY "Admins can insert stations"
  ON public.stations
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid()
      AND is_admin = TRUE
      AND is_active = TRUE
    )
  );

-- UPDATE: Sadece aktif admin kullanıcılar station güncelleyebilir
DROP POLICY IF EXISTS "Admins can update stations" ON public.stations;
CREATE POLICY "Admins can update stations"
  ON public.stations
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid()
      AND is_admin = TRUE
      AND is_active = TRUE
    )
  );

-- DELETE: Sadece aktif admin kullanıcılar station silebilir
DROP POLICY IF EXISTS "Admins can delete stations" ON public.stations;
CREATE POLICY "Admins can delete stations"
  ON public.stations
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid()
      AND is_admin = TRUE
      AND is_active = TRUE
    )
  );

-- ================================================
-- 6. BAŞLANGIÇ VERİLERİ
-- ================================================

-- Örnek Stations ekle
INSERT INTO public.stations (name, description) VALUES
  ('Station A', 'Ana üretim hattı istasyonu'),
  ('Station B', 'Kalite kontrol istasyonu'),
  ('Station C', 'Paketleme istasyonu')
ON CONFLICT (name) DO NOTHING;

-- ================================================
-- 7. YORUM VE AÇIKLAMALAR
-- ================================================

-- Tablo açıklamaları
COMMENT ON TABLE public.user_profiles IS 'Kullanıcı profil bilgileri ve yetkileri';
COMMENT ON TABLE public.stations IS 'Sistem istasyonları';

-- Kolon açıklamaları
COMMENT ON COLUMN public.user_profiles.username IS 'Benzersiz kullanıcı adı (3-50 karakter)';
COMMENT ON COLUMN public.user_profiles.is_admin IS 'Yönetici yetkisi';
COMMENT ON COLUMN public.user_profiles.is_active IS 'Hesap aktif mi? Pasif hesaplar giriş yapamaz';
COMMENT ON COLUMN public.user_profiles.station IS 'Atanan istasyon (opsiyonel)';

-- ================================================
-- 8. DOĞRULAMA SORĞULARI
-- ================================================

-- Tabloları listele
SELECT 
  schemaname,
  tablename,
  tableowner
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- RLS politikalarını kontrol et
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Trigger'ları kontrol et
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_timing,
  action_statement
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- İndeksleri kontrol et
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- ================================================
-- 9. İLK ADMIN KULLANICISI OLUŞTURMA
-- ================================================

/*
MANUEL ADIMLAR:

1. Supabase Dashboard > Authentication > Users
2. "Add User" butonuna tıkla
3. Email: admin@barcodetracking.com (veya istediğiniz domain)
4. Password: Güçlü bir şifre belirleyin
5. Confirm Email: ✓ (işaretli)
6. User Metadata (JSON):
   {
     "username": "admin",
     "full_name": "Administrator",
     "is_admin": true
   }
7. "Create User" butonuna tıkla

8. Ardından bu SQL'i çalıştırarak aktif yapın:
*/

-- Admin kullanıcısını aktif yap (email'i kendi admin email'iniz ile değiştirin)
UPDATE public.user_profiles 
SET is_active = TRUE 
WHERE username = 'admin';

-- Veya tüm mevcut kullanıcıları aktif yap
-- UPDATE public.user_profiles SET is_active = TRUE;

-- ================================================
-- 10. GÜVENLİK KONTROLÜ
-- ================================================

-- RLS'nin aktif olduğunu doğrula
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables 
WHERE schemaname = 'public'
AND tablename IN ('user_profiles', 'stations');

-- Politika sayılarını kontrol et
SELECT 
  tablename,
  COUNT(*) as policy_count
FROM pg_policies 
WHERE schemaname = 'public'
GROUP BY tablename;

-- ================================================
-- NOTLAR VE UYARILAR
-- ================================================

/*
✅ YAPILMASI GEREKENLER:

1. Bu SQL dosyasını Supabase SQL Editor'de çalıştırın
2. Supabase Settings > Authentication:
   - "Enable email confirmations" → Kapatın (OFF)
   - "Enable email OTP" → Opsiyonel
   - Session timeout → 604800 (7 gün) önerilen

3. İlk admin kullanıcısını manuel oluşturun (yukarıdaki adımlar)
4. Admin kullanıcısını aktif yapın (UPDATE komutu)

⚠️ ÖNEMLİ GÜVENLİK NOTLARI:

1. is_active kontrolü hem backend (RLS) hem frontend'de yapılır
2. Pasif kullanıcılar hiçbir işlem yapamaz
3. Admin olmayan kullanıcılar başkalarının profilini göremez
4. Trigger otomatik profil oluşturur (manuel oluşturma yok)
5. Yeni kullanıcılar varsayılan olarak PASIF gelir

🔐 VARSAYILAN GÜVENLİK AYARLARI:

- RLS: ✅ Aktif (tüm tablolarda)
- Email Confirmation: ❌ Kapalı olmalı
- is_active: ❌ Yeni kullanıcılar pasif
- is_admin: ❌ Yeni kullanıcılar operatör
- Trigger: ✅ Otomatik profil oluşturma

📝 KULLANICI KAYIT AKIŞI:

1. Kullanıcı /register sayfasından kaydolur
2. Trigger otomatik profil oluşturur (is_active=false)
3. Kullanıcı giriş yapmaya çalışır → "Hesap pasif" hatası
4. Admin /users sayfasından kullanıcıyı aktif yapar
5. Kullanıcı artık sisteme girebilir

🚀 DEPLOYMENT SONRASI:

1. İlk admin kullanıcısını oluşturun
2. Admin ile giriş yapın
3. Sistem ayarlarını kontrol edin
4. Test kullanıcısı ile kayıt olun
5. Admin olarak test kullanıcısını aktif yapın
6. Test kullanıcısı ile giriş yapın

✨ VERSION:
- Database Schema: v1.0
- RLS Policies: v1.0  
- Triggers: v1.0
- Registration System: v1.0
- Date: 2025-11-08
*/

-- ================================================
-- KURULUM TAMAMLANDI!
-- ================================================

-- Başarılı kurulum mesajı
DO $$
BEGIN
  RAISE NOTICE '✅ Barcode Tracking System veritabanı kurulumu tamamlandı!';
  RAISE NOTICE '📋 Tabloler: user_profiles, stations';
  RAISE NOTICE '🔐 RLS: Aktif';
  RAISE NOTICE '⚡ Trigger''lar: Yapılandırıldı';
  RAISE NOTICE '👤 Şimdi ilk admin kullanıcısını oluşturun!';
END $$;
