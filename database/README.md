# Barcode Tracking System - Database

Bu klasör Barcode Tracking System'in veritabanı kurulum dosyalarını içerir.

## 📁 Dosyalar

### 🚀 Ana Kurulum Dosyaları

| Dosya | Açıklama | Kullanım |
|-------|----------|----------|
| **COMPLETE_SETUP.sql** | ⭐ Komple veritabanı kurulum scripti | Yeni kurulumlar için (ÖNERİLEN) |
| **SETUP_GUIDE.md** | 📖 Detaylı kurulum rehberi | Adım adım talimatlar |
| **add_is_active_field.sql** | 🔄 is_active alanı migration | Mevcut DB güncellemesi için |

### 📄 Legacy Dosyalar (Eski)
- `schema.sql` - Eski schema dosyası
- `user_management_policies.sql` - Eski RLS politikaları
- `IMPROVED_TRIGGER.sql` - Eski trigger versiyonu
- `ULTIMATE_RLS_FIX.sql` - Eski RLS düzeltmeleri

## ⚡ Hızlı Başlangıç

### 🆕 Yeni Supabase Kurulumu

```bash
# 1. Supabase projesi oluştur (https://app.supabase.com)
# 2. Authentication > Settings > "Enable email confirmations" → OFF
# 3. SQL Editor > COMPLETE_SETUP.sql dosyasını çalıştır
# 4. Authentication > Users > İlk admin kullanıcısını oluştur
# 5. Admin kullanıcısını aktif yap (SQL: UPDATE user_profiles SET is_active = TRUE WHERE username = 'admin')
# 6. .env dosyasını yapılandır
# 7. npm run dev ile uygulamayı başlat
```

**Detaylı talimatlar için**: 👉 `SETUP_GUIDE.md` dosyasını okuyun.

## 🗄️ Veritabanı Yapısı

### Tablolar

#### `user_profiles`
```sql
id          UUID PRIMARY KEY (auth.users'a referans)
username    TEXT UNIQUE NOT NULL
full_name   TEXT
station     UUID (stations'a referans)
is_admin    BOOLEAN DEFAULT FALSE
is_active   BOOLEAN DEFAULT FALSE  -- ⭐ Yeni!
created_at  TIMESTAMP
updated_at  TIMESTAMP
```

#### `stations`
```sql
id          UUID PRIMARY KEY
name        TEXT UNIQUE NOT NULL
description TEXT
created_at  TIMESTAMP
updated_at  TIMESTAMP
```

### Önemli Özellikler

✅ **Row Level Security (RLS)**: Tüm tablolarda aktif  
✅ **Otomatik Profil Oluşturma**: Trigger ile  
✅ **Pasif Kullanıcı Kontrolü**: is_active ile  
✅ **Updated_at Otomasyonu**: Trigger ile  
✅ **Username Extraction**: Email'den otomatik  

## 🔐 Güvenlik

### RLS Politikaları

**user_profiles:**
- SELECT: Kullanıcı kendi profili VEYA admin
- INSERT: Sadece sistem (trigger)
- UPDATE: Kullanıcı kendi profili VEYA admin
- DELETE: Sadece aktif admin

**stations:**
- SELECT: Tüm aktif kullanıcılar
- INSERT/UPDATE/DELETE: Sadece aktif admin

### Önemli Notlar

⚠️ **is_active kontrolü**: Pasif kullanıcılar hiçbir işlem yapamaz  
⚠️ **Admin olmayan kullanıcılar**: Başkalarının profilini göremez  
⚠️ **Yeni kullanıcılar**: Varsayılan olarak PASIF gelir  

## 🧪 Test Verileri

### Örnek Stations
```sql
INSERT INTO stations (name, description) VALUES
  ('Station A', 'Ana üretim hattı'),
  ('Station B', 'Kalite kontrol'),
  ('Station C', 'Paketleme');
```

### İlk Admin Kullanıcı
```
Email: admin@barcodetracking.com
Username: admin
Full Name: Administrator
is_admin: true
is_active: true (manuel aktif yapılmalı)
```

## 📊 Migration Tarihçesi

| Tarih | Dosya | Değişiklik |
|-------|-------|------------|
| 2025-11-08 | COMPLETE_SETUP.sql | Komple yeniden yazıldı, is_active eklendi |
| 2025-11-08 | add_is_active_field.sql | is_active alanı migration'ı |
| 2025-11-06 | ULTIMATE_RLS_FIX.sql | RLS politikaları düzeltildi |
| 2025-11-05 | schema.sql | İlk schema oluşturuldu |

## 🔄 Güncelleme

### Mevcut Veritabanını Güncelleme

Eğer daha önce kurulum yaptıysanız ve sadece yeni özellikleri eklemek istiyorsanız:

```sql
-- is_active alanını ekle
\i add_is_active_field.sql

-- Mevcut kullanıcıları aktif yap
UPDATE user_profiles SET is_active = TRUE;
```

### Sıfırdan Kurulum

Veritabanını silip yeniden kurmak için:

```sql
-- Tabloları sil
DROP TABLE IF EXISTS user_profiles CASCADE;
DROP TABLE IF EXISTS stations CASCADE;

-- COMPLETE_SETUP.sql dosyasını çalıştır
\i COMPLETE_SETUP.sql
```

## 📖 Dokümantasyon

Detaylı dokümantasyon için:

- **📘 Kurulum**: `SETUP_GUIDE.md`
- **📗 Kayıt Sistemi**: `../documents/REGISTRATION-SYSTEM.md`
- **📕 Kullanıcı Yönetimi**: `../documents/04-USER-MANAGEMENT.md`
- **📙 Kimlik Doğrulama**: `../documents/03-AUTHENTICATION.md`

## ❓ Sorun Giderme

### "new row violates row-level security policy"
RLS politikalarını kontrol edin, `COMPLETE_SETUP.sql`'i tekrar çalıştırın.

### "Email confirmations are required"
Authentication Settings'de "Enable email confirmations" OFF yapın.

### "Hesabınız aktif değil"
Normal! Admin kullanıcı tarafından aktif edilmesi gerekiyor.

### Profil otomatik oluşturulmuyor
Trigger'ı kontrol edin:
```sql
SELECT * FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';
```

### Admin kullanıcı giriş yapamıyor
Manuel olarak aktif yapın:
```sql
UPDATE user_profiles SET is_active = TRUE WHERE username = 'admin';
```

## 🆘 Destek

Sorun yaşıyorsanız:

1. 📖 `SETUP_GUIDE.md` dosyasını okuyun
2. 🔍 Supabase logs'larını kontrol edin
3. 🔐 RLS politikalarını doğrulayın
4. ⚡ Trigger'ların çalıştığını kontrol edin

---

**Not**: Production ortamına geçerken email confirmation'ı açmayı unutmayın!

**Son Güncelleme**: 2025-11-08  
**Versiyon**: 2.0  
**Durum**: ✅ Production Ready

## 🚀 Quick Start

### 1. Initial Database Setup

```sql
-- Run in Supabase SQL Editor
-- File: schema.sql
-- Creates all tables, relationships, and basic structure
```

### 2. Setup RLS Policies

```sql
-- Run in Supabase SQL Editor
-- File: ULTIMATE_RLS_FIX.sql
-- Sets up all Row Level Security policies
```

### 3. Setup User Management

```sql
-- Run in Supabase SQL Editor
-- File: IMPROVED_TRIGGER.sql
-- Creates trigger for automatic profile creation
```

## 📄 File Details

### schema.sql
**Purpose:** Complete database schema  
**Contains:**
- Table definitions
- Relationships and foreign keys
- Indexes
- Basic constraints

**When to run:** Once during initial setup

### ULTIMATE_RLS_FIX.sql
**Purpose:** Row Level Security policies  
**Contains:**
- User profiles policies (SELECT, INSERT, UPDATE, DELETE)
- Stations policies
- Policy verification queries

**Features:**
- ✅ No recursive queries
- ✅ Clean and optimized
- ✅ Production-ready
- ✅ Supports admin and regular users

**When to run:** After schema setup or when updating security

### user_management_policies.sql
**Purpose:** Complete user management setup  
**Contains:**
- All RLS policies
- User profile trigger
- Stations policies
- Verification queries

**When to run:** Alternative to ULTIMATE_RLS_FIX.sql with additional features

### IMPROVED_TRIGGER.sql
**Purpose:** Auto-create user profiles  
**Contains:**
- Enhanced `handle_new_user()` function
- Support for station and is_admin fields
- Error handling
- ON CONFLICT update

**Features:**
- ✅ Automatically creates profile on user signup
- ✅ Handles station assignment
- ✅ Sets admin flag from metadata
- ✅ Prevents duplicate errors

**When to run:** After RLS policies setup

## 🔧 Usage Examples

### Setup Fresh Database

```bash
1. Open Supabase Dashboard → SQL Editor
2. Run schema.sql
3. Run ULTIMATE_RLS_FIX.sql
4. Run IMPROVED_TRIGGER.sql
5. Verify with test queries
```

### Update RLS Policies Only

```bash
1. Open Supabase Dashboard → SQL Editor
2. Run ULTIMATE_RLS_FIX.sql
3. Verify policies: SELECT * FROM pg_policies WHERE tablename = 'user_profiles'
```

### Add/Update Trigger

```bash
1. Open Supabase Dashboard → SQL Editor
2. Run IMPROVED_TRIGGER.sql
3. Test: Create a new user and check if profile auto-creates
```

## 🎯 Policy Overview

### User Profiles Policies

| Policy Name | Operation | Description |
|-------------|-----------|-------------|
| `authenticated_users_can_select` | SELECT | Everyone can read profiles |
| `authenticated_users_can_insert` | INSERT | Everyone can create profiles |
| `authenticated_users_can_update_own` | UPDATE | Users update own profile |
| `admins_can_update_all` | UPDATE | Admins update all profiles |
| `authenticated_users_can_delete_own` | DELETE | Users delete own profile |
| `admins_can_delete_all` | DELETE | Admins delete all profiles |

### Stations Policies

| Policy Name | Operation | Description |
|-------------|-----------|-------------|
| `Anyone can view stations` | SELECT | All users can view stations |
| `Admins can insert stations` | INSERT | Only admins create stations |
| `Admins can update stations` | UPDATE | Only admins update stations |
| `Admins can delete stations` | DELETE | Only admins delete stations |

## 🔍 Verification Queries

### Check RLS Policies

```sql
-- List all policies for user_profiles
SELECT policyname, cmd 
FROM pg_policies 
WHERE tablename = 'user_profiles'
ORDER BY cmd, policyname;
```

### Check Trigger

```sql
-- Verify trigger exists
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';
```

### Test User Profile Creation

```sql
-- Check if profiles are being created
SELECT id, username, full_name, is_admin, station
FROM user_profiles
ORDER BY created_at DESC
LIMIT 5;
```

## ⚠️ Important Notes

### Security
- **RLS is enabled** on all tables
- **Admin check** is done on every operation
- **No recursive queries** to prevent performance issues
- **Policies are permissive** (OR logic for multiple policies)

### Performance
- Policies are optimized for speed
- Indexes should be created on frequently queried columns
- Use `auth.uid()` for current user checks (fast)

### Maintenance
- Review policies quarterly
- Update trigger if user metadata structure changes
- Monitor slow queries and adjust indexes
- Keep scripts version controlled

## 🐛 Troubleshooting

### Login fails with 500 error
**Solution:** Run `ULTIMATE_RLS_FIX.sql` to fix recursive policy issues

### User profile not created automatically
**Solution:** Run `IMPROVED_TRIGGER.sql` and verify trigger exists

### Permission denied errors
**Solution:** Check RLS policies and ensure user has correct admin flag

### Duplicate key errors
**Solution:** IMPROVED_TRIGGER.sql handles this with ON CONFLICT

## 📚 Related Documentation

- [Database Schema Documentation](../documents/02-DATABASE-SCHEMA.md)
- [User Management Guide](../documents/04-USER-MANAGEMENT.md)
- [Troubleshooting Guide](../documents/11-TROUBLESHOOTING.md)

---

**Last Updated:** 2025-11-06  
**Status:** ✅ Production Ready  
**Active Files:** 4
