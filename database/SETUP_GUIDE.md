# 🚀 Yeni Supabase Kurulum Rehberi

## 📋 Gereksinimler
- Yeni Supabase projesi
- Proje URL'si ve Anon Key'i

## 🔧 Adım 1: Supabase Projesi Oluşturma

1. [Supabase Dashboard](https://app.supabase.com)'a gidin
2. "New Project" butonuna tıklayın
3. Proje bilgilerini doldurun:
   - **Name**: Barcode Tracking System
   - **Database Password**: Güçlü bir şifre oluşturun (kaydedin!)
   - **Region**: En yakın bölge
4. "Create new project" butonuna tıklayın
5. Proje hazır olana kadar bekleyin (~2 dakika)

## ⚙️ Adım 2: Authentication Ayarları

1. Sol menüden **Authentication** > **Settings** seçin
2. Aşağıdaki ayarları yapın:

### Email Auth Ayarları
```
✅ Enable Email provider: ON
❌ Enable email confirmations: OFF (ÖNEMLİ!)
✅ Enable sign-ups: ON
```

### Session Ayarları
```
JWT expiry: 3600 (1 saat)
Refresh token expiry: 604800 (7 gün)
```

### Site URL
```
Site URL: http://localhost:5173
Additional Redirect URLs: http://localhost:5173
```

3. **Save** butonuna tıklayın

## 🗄️ Adım 3: Veritabanı Kurulumu

1. Sol menüden **SQL Editor** seçin
2. "New Query" butonuna tıklayın
3. `database/COMPLETE_SETUP.sql` dosyasının içeriğini kopyalayın
4. SQL Editor'e yapıştırın
5. **Run** butonuna tıklayın (veya Ctrl+Enter)
6. Başarılı mesajı görene kadar bekleyin

### Beklenen Çıktı:
```
✅ Barcode Tracking System veritabanı kurulumu tamamlandı!
📋 Tabloler: user_profiles, stations
🔐 RLS: Aktif
⚡ Trigger'lar: Yapılandırıldı
👤 Şimdi ilk admin kullanıcısını oluşturun!
```

## 👤 Adım 4: İlk Admin Kullanıcısı Oluşturma

### Yöntem 1: Manuel (Önerilen)

1. Sol menüden **Authentication** > **Users** seçin
2. **Add User** butonuna tıklayın
3. Formu doldurun:

```
Email: admin@barcodetracking.com
Password: Admin123!@# (Güçlü bir şifre seçin)

☑️ Auto Confirm User: ON (İşaretli)

User Metadata (JSON):
{
  "username": "admin",
  "full_name": "Administrator",
  "is_admin": true
}
```

4. **Create User** butonuna tıklayın

### Yöntem 2: SQL ile

SQL Editor'de aşağıdaki komutu çalıştırın:

```sql
-- Admin kullanıcısını aktif yap
UPDATE public.user_profiles 
SET is_active = TRUE 
WHERE username = 'admin';
```

## 🔑 Adım 5: Frontend Konfigürasyonu

1. Proje klasöründe `.env` dosyası oluşturun:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_SUPABASE_EMAIL_DOMAIN=barcodetracking.com
```

2. Supabase bilgilerini alın:
   - Sol menüden **Settings** > **API** seçin
   - **Project URL** ve **anon/public key** kopyalayın
   - `.env` dosyasına yapıştırın

## 🧪 Adım 6: Test

### 1. Uygulamayı Başlatın
```bash
npm run dev
```

### 2. Admin ile Giriş Yapın
```
http://localhost:5173/login

Username: admin
Password: [Adım 4'te belirlediğiniz şifre]
```

### 3. Kullanıcı Kaydı Testi
```
1. http://localhost:5173/register adresine gidin
2. Yeni kullanıcı oluşturun:
   - Username: testuser
   - Full Name: Test User
   - Password: Test123!
   - Confirm Password: Test123!
3. "Hesap Oluştur" butonuna tıklayın
4. Başarı mesajını görün
```

### 4. Pasif Hesap Testi
```
1. Test kullanıcısı ile giriş yapmayı deneyin
2. "Hesabınız aktif değil" hatası görmelisiniz
```

### 5. Admin ile Aktivasyon
```
1. Admin ile giriş yapın
2. /users sayfasına gidin
3. Test kullanıcısını bulun (kırmızı "Pasif" badge)
4. Edit butonuna tıklayın
5. "Active Account" checkbox'ını işaretleyin
6. "Kaydet" butonuna tıklayın
7. Yeşil "Aktif" badge görmelisiniz
```

### 6. Aktif Hesap ile Giriş
```
1. Çıkış yapın
2. Test kullanıcısı ile giriş yapın
3. Başarıyla dashboard'a yönlendirilmelisiniz
```

## 🔍 Adım 7: Doğrulama

### Tabloları Kontrol Edin
```sql
-- SQL Editor'de çalıştırın
SELECT * FROM public.user_profiles;
SELECT * FROM public.stations;
```

### RLS Politikalarını Kontrol Edin
```sql
SELECT 
  tablename,
  policyname,
  cmd
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

### Trigger'ları Kontrol Edin
```sql
SELECT 
  trigger_name,
  event_object_table
FROM information_schema.triggers
WHERE trigger_schema = 'public';
```

## ❗ Sorun Giderme

### Hata: "User already registered"
**Çözüm**: Email zaten kullanılıyor. Farklı bir email/username deneyin.

### Hata: "Email confirmations are required"
**Çözüm**: Authentication > Settings > "Enable email confirmations" OFF yapın.

### Hata: "new row violates row-level security policy"
**Çözüm**: RLS politikalarının doğru kurulduğunu kontrol edin. `COMPLETE_SETUP.sql`'i tekrar çalıştırın.

### Hata: "Hesabınız aktif değil"
**Beklenen Davranış**: Bu normal! Admin kullanıcı tarafından aktif edilmesi gerekiyor.

### Admin Kullanıcı Giriş Yapamıyor
**Çözüm**: Admin kullanıcısını manuel olarak aktif yapın:
```sql
UPDATE public.user_profiles 
SET is_active = TRUE 
WHERE username = 'admin';
```

### Profil Otomatik Oluşturulmuyor
**Çözüm**: Trigger'ın çalıştığını kontrol edin:
```sql
SELECT * FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';
```

### Station'lar Görünmüyor
**Çözüm**: Örnek station'ları ekleyin:
```sql
INSERT INTO public.stations (name, description) VALUES
  ('Station A', 'Ana üretim hattı'),
  ('Station B', 'Kalite kontrol'),
  ('Station C', 'Paketleme')
ON CONFLICT (name) DO NOTHING;
```

## 📚 Ek Kaynaklar

### Supabase Dökümanları
- [Authentication](https://supabase.com/docs/guides/auth)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Database Functions](https://supabase.com/docs/guides/database/functions)

### Proje Dökümanları
- `documents/REGISTRATION-SYSTEM.md` - Kayıt sistemi detayları
- `documents/04-USER-MANAGEMENT.md` - Kullanıcı yönetimi
- `documents/03-AUTHENTICATION.md` - Kimlik doğrulama

## ✅ Kurulum Kontrol Listesi

- [ ] Supabase projesi oluşturuldu
- [ ] Email confirmation kapatıldı
- [ ] `COMPLETE_SETUP.sql` çalıştırıldı
- [ ] İlk admin kullanıcısı oluşturuldu
- [ ] Admin kullanıcısı aktif yapıldı
- [ ] `.env` dosyası yapılandırıldı
- [ ] Uygulama başlatıldı
- [ ] Admin girişi test edildi
- [ ] Yeni kullanıcı kaydı test edildi
- [ ] Pasif hesap kontrolü test edildi
- [ ] Admin aktivasyonu test edildi
- [ ] Aktif kullanıcı girişi test edildi

## 🎉 Tamamlandı!

Kurulum başarıyla tamamlandı. Artık sistemi kullanmaya başlayabilirsiniz.

**Varsayılan Giriş Bilgileri:**
```
Username: admin
Password: [Oluşturma sırasında belirlediğiniz]
```

**Önemli Hatırlatmalar:**
1. Production'da güçlü şifreler kullanın
2. Email confirmation'ı açmayı düşünün (production için)
3. Düzenli olarak backup alın
4. RLS politikalarını değiştirmeyin
5. Admin şifresini güvenli tutun

---

**Son Güncelleme**: 2025-11-08  
**Versiyon**: 1.0  
**Destek**: documents/ klasöründeki dökümanları inceleyin
