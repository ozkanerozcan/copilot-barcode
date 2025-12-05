# Supabase .env Dosyası ile CORS Düzeltmesi

## Adım 1: Supabase .env Dosyasını Bulun

Supabase kurulumunuzun kök dizininde `.env` dosyasını bulun.

Genellikle:
- Linux/Mac: `/opt/supabase/.env` veya `~/supabase/.env`
- Windows: `C:\supabase\.env`

## Adım 2: .env Dosyasını Düzenleyin

`.env` dosyasını açın ve şu satırları **bulun veya ekleyin**:

```bash
############
# API Settings
############

# Kong Gateway URL
API_EXTERNAL_URL=https://supabasekong-n80sgs0ocog088c08sk84o00.ozkanerozcan.com

# Frontend URL
SITE_URL=http://localhost:5173

# CORS için izin verilen origin'ler (virgülle ayrılmış)
ADDITIONAL_REDIRECT_URLS=http://localhost:5173,http://localhost:3000,http://localhost:5174,http://127.0.0.1:5173

############
# Auth Settings
############

# JWT Secret (mevcut olanı değiştirmeyin, yoksa ekleyin)
JWT_SECRET=your-super-secret-jwt-token-with-at-least-32-characters-long

# JWT Expiry
JWT_EXP=3600

# Disable Email Confirmation (development için)
DISABLE_SIGNUP=false
MAILER_AUTOCONFIRM=true

############
# Kong CORS Settings (Önemli!)
############

# Kong için özel CORS ayarları
KONG_DECLARATIVE_CONFIG=/var/lib/kong/kong.yml
ADDITIONAL_CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://localhost:5174,http://127.0.0.1:5173

############
# Database
############

# Postgres bağlantı bilgileri (mevcut olanları değiştirmeyin)
POSTGRES_HOST=db
POSTGRES_DB=postgres
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your-super-secret-and-long-postgres-password

############
# API Keys (Mevcut olanları kullanın)
############

ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsImlhdCI6MTc2MjU3ODU0MCwiZXhwIjo0OTE4MjUyMTQwLCJyb2xlIjoiYW5vbiJ9.v4-07KTvQ8kqUSa4AjtWyjLVRPdyiGEradv-VEsQ-2c
SERVICE_ROLE_KEY=your-service-role-key
```

## Adım 3: Önemli Değişkenler

Mutlaka kontrol edin:

```bash
# 1. Frontend URL'inizi belirtin
SITE_URL=http://localhost:5173

# 2. İzin verilen origin'leri ekleyin
ADDITIONAL_REDIRECT_URLS=http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173

# 3. Kong için CORS origin'leri
ADDITIONAL_CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173
```

## Adım 4: Servisleri Yeniden Başlatın

`.env` dosyasını kaydettikten sonra Supabase servislerini yeniden başlatın:

```bash
# Tüm servisleri restart
cd /path/to/supabase
docker-compose restart

# VEYA sadece ilgili servisleri
docker-compose restart kong
docker-compose restart auth
docker-compose restart rest
```

## Adım 5: Kontrol Edin

Servisler yeniden başladıktan sonra browser console'da test edin:

```javascript
fetch('https://supabasekong-n80sgs0ocog088c08sk84o00.ozkanerozcan.com/auth/v1/health')
  .then(r => r.json())
  .then(data => console.log('✅ CORS çalışıyor!', data))
  .catch(err => console.error('❌ Hala CORS hatası:', err))
```

## Eğer Hala Çalışmazsa

### Plan B: Kong Yapılandırma Dosyası

`.env` yeterli olmazsa, `volumes/api/kong.yml` dosyasını da kontrol edin:

```yaml
_format_version: "1.1"

services:
  - name: auth
    url: http://auth:9999
    routes:
      - name: auth
        paths:
          - /auth/v1/
    plugins:
      - name: cors
        config:
          origins:
            - "*"
          credentials: true
          max_age: 3600
```

### Plan C: docker-compose.yml

Eğer `.env` değişkenleri algılanmıyorsa, `docker-compose.yml` dosyasında Kong servisine doğrudan ekleyin:

```yaml
services:
  kong:
    image: kong:2.8-alpine
    environment:
      KONG_DATABASE: 'off'
      KONG_DECLARATIVE_CONFIG: /var/lib/kong/kong.yml
      KONG_PLUGINS: bundled,cors
      # CORS ayarları
      KONG_HEADERS: "Access-Control-Allow-Origin: *"
      KONG_HEADERS: "Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS"
      KONG_HEADERS: "Access-Control-Allow-Headers: Content-Type, Authorization, apikey"
```

## Özet - Yapılacaklar

1. ✅ Supabase `.env` dosyasını bulun
2. ✅ `SITE_URL=http://localhost:5173` ekleyin
3. ✅ `ADDITIONAL_REDIRECT_URLS=http://localhost:5173,...` ekleyin
4. ✅ `ADDITIONAL_CORS_ALLOWED_ORIGINS=http://localhost:5173,...` ekleyin
5. ✅ `docker-compose restart` çalıştırın
6. ✅ Frontend'de test edin

## Örnek Tamamlanmış .env Dosyası

```bash
API_EXTERNAL_URL=https://supabasekong-n80sgs0ocog088c08sk84o00.ozkanerozcan.com
SITE_URL=http://localhost:5173
ADDITIONAL_REDIRECT_URLS=http://localhost:5173,http://localhost:3000
ADDITIONAL_CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173

JWT_SECRET=your-super-secret-jwt-token-with-at-least-32-characters-long
JWT_EXP=3600

POSTGRES_HOST=db
POSTGRES_DB=postgres
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your-postgres-password

ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsImlhdCI6MTc2MjU3ODU0MCwiZXhwIjo0OTE4MjUyMTQwLCJyb2xlIjoiYW5vbiJ9.v4-07KTvQ8kqUSa4AjtWyjLVRPdyiGEradv-VEsQ-2c
SERVICE_ROLE_KEY=your-service-role-key
```

Bu kadar! 🎉
