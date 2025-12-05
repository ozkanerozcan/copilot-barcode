# Kullanıcı Kayıt Sistemi (Registration System)

**Oluşturulma Tarihi:** 2025-11-08  
**Durum:** Aktif ve Hazır

---

## 📋 Genel Bakış

Yeni kullanıcı kayıt sistemi, kullanıcıların kendi hesaplarını oluşturmasına olanak tanır. Ancak, güvenlik ve kontrol amacıyla, yeni oluşturulan hesaplar varsayılan olarak **pasif** durumda gelir ve yönetici tarafından **aktif edilmesi** gerekir.

## 🎯 Temel Özellikler

### Kullanıcı Tarafı
- ✅ **Kayıt Sayfası**: Kullanıcılar `/register` sayfasından hesap oluşturabilir
- ✅ **Otomatik Pasif Durum**: Yeni hesaplar `is_active = false` olarak oluşturulur
- ✅ **Giriş Engelleme**: Pasif hesaplar sisteme giriş yapamaz
- ✅ **Bilgilendirme Mesajı**: Kayıt sonrası kullanıcıya onay bekleme mesajı gösterilir

### Yönetici Tarafı
- ✅ **Kullanıcı Yönetimi**: Admin kullanıcı oluşturma özelliği kaldırıldı
- ✅ **Hesap Aktivasyonu**: Mevcut kullanıcıları aktif/pasif yapabilir
- ✅ **Kullanıcı Düzenleme**: Tüm kullanıcı ayarlarını değiştirebilir
- ✅ **Durum Görüntüleme**: Kullanıcı listesinde aktif/pasif durumu görünür

## 📁 Dosya Yapısı

### Yeni Dosyalar
```
src/pages/Register.jsx          - Kayıt sayfası komponenti
database/add_is_active_field.sql - Veritabanı migration
documents/REGISTRATION-SYSTEM.md - Bu doküman
```

### Güncellenen Dosyalar
```
src/pages/Users.jsx              - Kullanıcı yönetim sayfası
src/pages/Login.jsx              - Giriş sayfası
src/App.jsx                      - Route tanımları
src/contexts/AuthContext.jsx     - Kimlik doğrulama mantığı
src/locales/en.json              - İngilizce çeviriler
src/locales/tr.json              - Türkçe çeviriler
src/index.css                    - Stil tanımları
```

## 🗄️ Veritabanı Değişiklikleri

### Yeni Alan: `is_active`

```sql
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT FALSE;
```

**Özellikler:**
- Tip: `BOOLEAN`
- Varsayılan: `FALSE` (pasif)
- Null Olamaz: `NOT NULL`
- İndeks: `idx_user_profiles_is_active`

### Trigger Güncellemesi

`handle_new_user()` fonksiyonu güncellendi:
- Yeni kayıtlar otomatik olarak `is_active = FALSE` ile oluşturulur
- Mevcut kullanıcılar `TRUE` olarak güncellendi

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, username, full_name, is_admin, is_active)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE((NEW.raw_user_meta_data->>'is_admin')::boolean, FALSE),
    FALSE  -- Yeni kullanıcılar pasif
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## 🔐 Kayıt Akışı

### 1. Kullanıcı Kayıt Süreci

```
Kullanıcı /register sayfasını açar
    ↓
Form doldurulur:
  - Kullanıcı adı (3-50 karakter)
  - Ad Soyad
  - Şifre (min 6 karakter)
  - Şifre Tekrar
    ↓
Form doğrulaması
    ↓
Supabase Auth'a kayıt
    ↓
Trigger otomatik profil oluşturur
  (is_active = FALSE)
    ↓
Başarı mesajı gösterilir
    ↓
3 saniye sonra /login'e yönlendirilir
```

### 2. Giriş Kontrolü

```
Kullanıcı username/password girer
    ↓
Supabase Auth doğrulaması
    ↓
user_profiles'dan is_active kontrolü
    ↓
is_active = FALSE mi?
    ├─ EVET → Oturumu kapat
    │          "Hesabınız aktif değil" mesajı
    │          Giriş engellenir
    └─ HAYIR → Giriş başarılı
               Dashboard'a yönlendir
```

### 3. Yönetici Aktivasyon

```
Admin /users sayfasını açar
    ↓
Pasif kullanıcıları görür (kırmızı badge)
    ↓
Kullanıcıya tıklar → Edit
    ↓
"Active Account" checkbox'ı işaretler
    ↓
Kaydet butonuna tıklar
    ↓
is_active = TRUE olarak güncellenir
    ↓
Kullanıcı artık giriş yapabilir
```

## 🎨 UI/UX Özellikleri

### Kayıt Sayfası (`/register`)

**Form Alanları:**
```jsx
<form>
  <input type="text" name="username" />      // Kullanıcı adı
  <input type="text" name="full_name" />     // Ad Soyad
  <input type="password" name="password" />   // Şifre
  <input type="password" name="confirmPassword" /> // Şifre Tekrar
  <button type="submit">Hesap Oluştur</button>
</form>
```

**Doğrulama Kuralları:**
- ✅ Kullanıcı adı: 3-50 karakter, `a-z`, `A-Z`, `0-9`, `_`, `-`
- ✅ Şifre: Minimum 6 karakter
- ✅ Şifre eşleşmesi kontrolü
- ✅ Ad Soyad: Zorunlu alan

**Başarı Ekranı:**
```
✓ Kayıt Başarılı!

Hesabınız başarıyla oluşturuldu.
Hesabınızın aktif edilmesi için yönetici onayını bekleyiniz.

Giriş sayfasına yönlendiriliyorsunuz...
```

### Kullanıcı Yönetim Sayfası (`/users`)

**Değişiklikler:**
- ❌ "Yeni Kullanıcı Oluştur" butonu kaldırıldı
- ✅ "Durum" kolonu eklendi
- ✅ Aktif/Pasif badge'leri eklendi
- ✅ Edit modalda "Active Account" checkbox'ı eklendi

**Durum Badge'leri:**

```css
/* Aktif Kullanıcı - Yeşil */
.users-badge-active {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.05) 100%);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.2);
}

/* Pasif Kullanıcı - Kırmızı */
.users-badge-inactive {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.05) 100%);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.2);
}
```

**Tablo Görünümü:**
```
| Kullanıcı | Ad Soyad  | İstasyon | Rol      | Durum   | İşlemler |
|-----------|-----------|----------|----------|---------|----------|
| admin     | Admin     | -        | Yönetici | ✓ Aktif | ✏️ 🗑️   |
| john      | John Doe  | Station1 | Operatör | ✓ Aktif | ✏️ 🗑️   |
| jane      | Jane Doe  | Station2 | Operatör | ✗ Pasif | ✏️ 🗑️   |
```

### Giriş Sayfası (`/login`)

**Yeni Özellikler:**
- ✅ "Yeni hesap oluştur" linki eklendi
- ✅ Pasif hesap kontrolü eklendi
- ✅ Pasif hesap için özel hata mesajı

**Kayıt Linki:**
```jsx
<Link to="/register" className="register-link">
  <UserPlus size={16} />
  Yeni hesap oluştur
</Link>
```

## 🔒 Güvenlik Özellikleri

### 1. Otomatik Pasif Durum
- Yeni kayıtlar varsayılan olarak pasif
- Yönetici onayı gerektirir
- Kötü niyetli kayıtlar otomatik olarak engellenmiş olur

### 2. Giriş Kontrolü
- Her giriş denemesinde `is_active` kontrolü
- Pasif hesaplar oturumu açamaz
- Açık oturumlar bile kontrol edilir (AuthContext)

### 3. Token Kontrolü
- AuthContext her token refresh'te `is_active` kontrolü yapar
- Yönetici bir hesabı pasif yaparsa, mevcut oturum sonlandırılır

### 4. Veritabanı Seviyesi Kontrol
- RLS politikaları ile ek koruma
- Pasif kullanıcılar veri çekemez

## 🌐 Çoklu Dil Desteği

### İngilizce (en.json)
```json
{
  "auth": {
    "registerTitle": "Create Account",
    "registerSubtitle": "Register to start using Barcode Tracking System",
    "registerButton": "Create Account",
    "registering": "Creating account...",
    "createAccount": "Create new account",
    "backToLogin": "Back to Login",
    "confirmPassword": "Confirm Password",
    "accountInactive": "Your account is not active. Please contact the administrator.",
    "registrationSuccess": "Registration Successful!",
    "registrationSuccessMessage": "Your account has been created successfully. Please wait for admin approval to activate your account."
  },
  "users": {
    "isActive": "Active Account",
    "status": "Status",
    "active": "Active",
    "inactive": "Inactive"
  }
}
```

### Türkçe (tr.json)
```json
{
  "auth": {
    "registerTitle": "Hesap Oluştur",
    "registerSubtitle": "Barkod Takip Sistemi'ni kullanmaya başlamak için kayıt olun",
    "registerButton": "Hesap Oluştur",
    "registering": "Hesap oluşturuluyor...",
    "createAccount": "Yeni hesap oluştur",
    "backToLogin": "Girişe Dön",
    "confirmPassword": "Şifre Tekrar",
    "accountInactive": "Hesabınız aktif değil. Lütfen yöneticiye başvurun.",
    "registrationSuccess": "Kayıt Başarılı!",
    "registrationSuccessMessage": "Hesabınız başarıyla oluşturuldu. Hesabınızın aktif edilmesi için yönetici onayını bekleyiniz."
  },
  "users": {
    "isActive": "Aktif Hesap",
    "status": "Durum",
    "active": "Aktif",
    "inactive": "Pasif"
  }
}
```

## 🧪 Test Senaryoları

### Test 1: Yeni Kullanıcı Kaydı
```
1. /register sayfasını aç
2. Formu doldur
3. "Hesap Oluştur" butonuna tıkla
4. Başarı mesajını gör
5. /login sayfasına yönlendir
```
**Beklenen:** ✅ Başarılı kayıt, pasif durum

### Test 2: Pasif Hesapla Giriş Denemesi
```
1. Yeni kayıtlı kullanıcı ile /login
2. Username ve password gir
3. "Giriş Yap" butonuna tıkla
```
**Beklenen:** ❌ "Hesabınız aktif değil" hatası

### Test 3: Yönetici Aktivasyonu
```
1. Admin olarak /users sayfasını aç
2. Pasif kullanıcıyı bul (kırmızı badge)
3. Edit butonuna tıkla
4. "Active Account" checkbox'ı işaretle
5. Kaydet
```
**Beklenen:** ✅ Kullanıcı aktif, yeşil badge

### Test 4: Aktif Hesapla Giriş
```
1. Aktif edilmiş kullanıcı ile /login
2. Username ve password gir
3. "Giriş Yap" butonuna tıkla
```
**Beklenen:** ✅ Başarılı giriş, dashboard'a yönlendir

### Test 5: Mevcut Oturumun Pasifleştirilmesi
```
1. Kullanıcı giriş yapmış durumda
2. Admin kullanıcıyı pasif yapar
3. Kullanıcı sayfayı yeniler veya başka sayfaya gider
```
**Beklenen:** 🔒 Oturum kapanır, /login'e yönlendirilir

## 📊 İstatistikler

Kullanıcı yönetim sayfasında yeni istatistikler:

```jsx
stats = {
  total: users.length,
  admins: users.filter(u => u.is_admin).length,
  operators: users.filter(u => !u.is_admin).length,
  active: users.filter(u => u.is_active).length,
  inactive: users.filter(u => !u.is_active).length
}
```

**Gösterim:**
- Toplam Kullanıcı (Mavi)
- Yöneticiler (Mor)
- Operatörler (Teal)
- Aktif Kullanıcılar (Yeşil) - Yeni
- Pasif Kullanıcılar (Kırmızı) - Yeni

## 🚀 Deployment Adımları

### 1. Veritabanı Migration
```sql
-- Supabase SQL Editor'de çalıştır
\i database/add_is_active_field.sql
```

### 2. Mevcut Kullanıcıları Aktifleştir
```sql
UPDATE user_profiles SET is_active = TRUE;
```

### 3. Frontend Deploy
```bash
npm run build
npm run deploy
```

## ⚠️ Önemli Notlar

1. **Mevcut Kullanıcılar**: Migration sonrası tüm mevcut kullanıcılar otomatik olarak aktif yapılır
2. **Admin Hesabı**: En az bir admin hesabının aktif kalması önemlidir
3. **Kayıt Kontrolü**: Kayıt sayfası public olduğu için spam kayıtlar olabilir
4. **E-posta Doğrulaması**: Şu an yok, gelecekte eklenebilir

## 🔮 Gelecek Geliştirmeler

### Planlanan Özellikler

1. **E-posta Doğrulaması**
   - Kayıt sonrası e-posta onayı
   - E-posta doğrulanmadan giriş engeli

2. **Kayıt Onay Sistemi**
   - Admin için bildirim sistemi
   - Toplu onaylama/reddetme

3. **Kayıt Kısıtlamaları**
   - IP bazlı rate limiting
   - reCAPTCHA entegrasyonu
   - Kullanıcı adı kara listesi

4. **Kayıt İstatistikleri**
   - Bekleyen kayıtlar sayısı
   - Günlük/haftalık kayıt grafikleri

5. **Kullanıcı Davet Sistemi**
   - Admin invite kodu oluşturabilir
   - Sadece kod ile kayıt olunabilir

## 📝 Changelog

### Version 1.0.0 (2025-11-08)
- ✅ Kayıt sayfası oluşturuldu
- ✅ `is_active` alanı eklendi
- ✅ Pasif hesap kontrolü eklendi
- ✅ Admin kullanıcı oluşturma kaldırıldı
- ✅ Durum badge'leri eklendi
- ✅ Dokümantasyon tamamlandı

---

**Son Güncelleme:** 2025-11-08  
**Yazar:** Development Team  
**Durum:** ✅ Prod Ready
