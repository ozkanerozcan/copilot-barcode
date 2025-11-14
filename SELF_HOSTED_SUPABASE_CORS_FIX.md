# Self-Hosted Supabase CORS Düzeltmesi

## Supabase Kurulum Klasörünü Bulun

Supabase'i Docker Compose ile kurduysanız, genellikle:
- `/var/lib/supabase/` (Linux)
- `~/supabase/` (Linux/Mac)
- `C:\supabase\` (Windows)

veya GitHub'dan klonladıysanız:
- `supabase/docker/` klasörü

## Çözüm 1: Kong Yapılandırma Dosyasını Düzenleyin

### Adım 1: kong.yml Dosyasını Bulun

Supabase kurulumunda `kong.yml` veya `kong.yaml` dosyasını bulun.

Genellikle burada: `volumes/api/kong.yml`

### Adım 2: CORS Plugin'ini Ekleyin

`kong.yml` dosyasını açın ve şu satırları ekleyin:

```yaml
_format_version: "2.1"

services:
  # Auth Service
  - name: auth
    url: http://auth:9999
    routes:
      - name: auth
        paths:
          - /auth/v1/
        strip_path: false
    plugins:
      - name: cors
        config:
          origins:
            - http://localhost:5173
            - http://localhost:3000
            - http://127.0.0.1:5173
            - "*"
          methods:
            - GET
            - POST
            - PUT
            - DELETE
            - PATCH
            - OPTIONS
          headers:
            - Accept
            - Authorization
            - Content-Type
            - apikey
            - x-client-info
          exposed_headers:
            - Content-Length
            - Content-Type
          credentials: true
          max_age: 3600

  # Rest Service
  - name: rest
    url: http://rest:3000
    routes:
      - name: rest
        paths:
          - /rest/v1/
        strip_path: false
    plugins:
      - name: cors
        config:
          origins:
            - http://localhost:5173
            - http://localhost:3000
            - http://127.0.0.1:5173
            - "*"
          methods:
            - GET
            - POST
            - PUT
            - DELETE
            - PATCH
            - OPTIONS
          headers:
            - Accept
            - Authorization
            - Content-Type
            - apikey
            - x-client-info
          exposed_headers:
            - Content-Length
            - Content-Type
          credentials: true
          max_age: 3600

  # Storage Service
  - name: storage
    url: http://storage:5000
    routes:
      - name: storage
        paths:
          - /storage/v1/
        strip_path: false
    plugins:
      - name: cors
        config:
          origins:
            - http://localhost:5173
            - http://localhost:3000
            - http://127.0.0.1:5173
            - "*"
          methods:
            - GET
            - POST
            - PUT
            - DELETE
            - PATCH
            - OPTIONS
          headers:
            - Accept
            - Authorization
            - Content-Type
            - apikey
            - x-client-info
          exposed_headers:
            - Content-Length
            - Content-Type
          credentials: true
          max_age: 3600
```

### Adım 3: Kong'u Yeniden Başlatın

```bash
# Docker Compose ile
cd /path/to/supabase
docker-compose restart kong

# Sadece Kong container'ı
docker restart supabase-kong
```

## Çözüm 2: Environment Variable ile CORS

`docker-compose.yml` dosyasında Kong servisine environment variable ekleyin:

```yaml
services:
  kong:
    image: kong:2.8-alpine
    environment:
      # Mevcut environment variables...
      KONG_PLUGINS: bundled,cors
      # CORS için
      KONG_CORS_ORIGINS: "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,*"
      KONG_CORS_CREDENTIALS: "true"
```

Sonra:
```bash
docker-compose down
docker-compose up -d
```

## Çözüm 3: .env Dosyasını Düzenleyin

Supabase'in kök dizininde `.env` dosyasını bulun ve ekleyin:

```bash
# API Settings
API_EXTERNAL_URL=https://supabasekong-n80sgs0ocog088c08sk84o00.ozkanerozcan.com
SITE_URL=http://localhost:5173

# CORS
ADDITIONAL_REDIRECT_URLS=http://localhost:5173,http://localhost:3000
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173
```

Sonra tüm servisleri yeniden başlatın:
```bash
docker-compose restart
```

## Çözüm 4: Nginx Reverse Proxy (Eğer kullanıyorsanız)

Supabase'in önünde Nginx varsa, Nginx config'e ekleyin:

```nginx
location / {
    if ($request_method = 'OPTIONS') {
        add_header 'Access-Control-Allow-Origin' '*';
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        add_header 'Access-Control-Allow-Headers' 'Authorization, Content-Type, apikey, x-client-info';
        add_header 'Access-Control-Max-Age' 3600;
        add_header 'Content-Type' 'text/plain charset=UTF-8';
        add_header 'Content-Length' 0;
        return 204;
    }

    add_header 'Access-Control-Allow-Origin' '*' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Authorization, Content-Type, apikey, x-client-info' always;
    
    proxy_pass https://supabasekong-n80sgs0ocog088c08sk84o00.ozkanerozcan.com;
}
```

## Test Etme

Değişikliklerden sonra test edin:

```bash
# Browser Console'da
fetch('https://supabasekong-n80sgs0ocog088c08sk84o00.ozkanerozcan.com/auth/v1/health', {
  method: 'GET',
  headers: {
    'apikey': 'your-anon-key'
  }
})
.then(r => r.json())
.then(console.log)
.catch(console.error)
```

## Supabase Kurulum Dosyalarına Erişemiyorsanız

Eğer sunucuya erişiminiz yoksa:

1. **Sunucu yöneticinizle iletişime geçin**
2. Bu dokümandaki ayarları gönderin
3. CORS ayarlarını yapmasını isteyin

## Geçici Çözüm (Development İçin)

Browser extension kullanın:
- Chrome: "Allow CORS: Access-Control-Allow-Origin"
- Firefox: "CORS Everywhere"

**UYARI:** Bu sadece development için! Production'da asla kullanmayın.
