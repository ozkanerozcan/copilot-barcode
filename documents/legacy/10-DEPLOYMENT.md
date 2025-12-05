# Deployment Guide

## 🚀 Deployment Options

The application can be deployed to various platforms. Here are the recommended options:

### 1. Vercel (Recommended)
### 2. Netlify
### 3. CloudFlare Pages
### 4. GitHub Pages
### 5. Self-Hosted (VPS/Docker)

## 📦 Build Preparation

### Environment Variables

Create `.env.production` file:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key
VITE_SUPABASE_EMAIL_DOMAIN=barcodetracking.com
```

### Build Commands

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Preview build locally (optional)
npm run preview
```

### Build Output

```
dist/
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── logo-[hash].svg
├── index.html
└── vite.svg
```

## 🌐 Vercel Deployment (Recommended)

### Why Vercel?

- ✅ Zero configuration
- ✅ Automatic deployments
- ✅ Preview deployments for PRs
- ✅ Global CDN
- ✅ Free SSL
- ✅ Custom domains
- ✅ Environment variables management
- ✅ Analytics built-in

### Deploy Steps

**1. Install Vercel CLI:**
```bash
npm install -g vercel
```

**2. Login to Vercel:**
```bash
vercel login
```

**3. Deploy:**
```bash
vercel
```

**4. Follow prompts:**
- Set up and deploy? Yes
- Which scope? Select your account
- Link to existing project? No
- Project name? copilot_barcode
- Which directory? ./
- Override settings? No

**5. Set environment variables:**
```bash
vercel env add VITE_SUPABASE_URL production
vercel env add VITE_SUPABASE_ANON_KEY production
vercel env add VITE_SUPABASE_EMAIL_DOMAIN production
```

**6. Deploy to production:**
```bash
vercel --prod
```

### Vercel Configuration

Create `vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### Automatic Deployments (GitHub)

1. **Connect GitHub:**
   - Go to vercel.com
   - Click "Import Project"
   - Connect GitHub
   - Select repository

2. **Configure project:**
   - Framework: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
   - Add environment variables

3. **Deploy:**
   - Push to main → Auto deploy to production
   - Push to other branches → Preview deployments

## 🌍 Netlify Deployment

### Deploy Steps

**1. Install Netlify CLI:**
```bash
npm install -g netlify-cli
```

**2. Login:**
```bash
netlify login
```

**3. Initialize:**
```bash
netlify init
```

**4. Deploy:**
```bash
netlify deploy --prod
```

### Netlify Configuration

Create `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Environment Variables

```bash
# Set via CLI
netlify env:set VITE_SUPABASE_URL "your-url"
netlify env:set VITE_SUPABASE_ANON_KEY "your-key"

# Or via Netlify dashboard
# Site settings → Environment variables
```

## ☁️ CloudFlare Pages

### Deploy Steps

1. **Login to CloudFlare**
2. **Go to Pages**
3. **Connect GitHub repository**
4. **Configure:**
   - Build command: `npm run build`
   - Build output: `dist`
5. **Add environment variables**
6. **Deploy**

### CloudFlare Configuration

- Framework: None (or Vite)
- Build command: `npm run build`
- Build output: `dist`
- Root directory: `/`

## 🐳 Docker Deployment

### Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_SUPABASE_EMAIL_DOMAIN

RUN npm run build

# Production stage
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    # Cache static assets
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Build & Run

```bash
# Build image
docker build \
  --build-arg VITE_SUPABASE_URL=your-url \
  --build-arg VITE_SUPABASE_ANON_KEY=your-key \
  --build-arg VITE_SUPABASE_EMAIL_DOMAIN=barcodetracking.com \
  -t barcode-tracking .

# Run container
docker run -p 80:80 barcode-tracking
```

### Docker Compose

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      args:
        VITE_SUPABASE_URL: ${VITE_SUPABASE_URL}
        VITE_SUPABASE_ANON_KEY: ${VITE_SUPABASE_ANON_KEY}
        VITE_SUPABASE_EMAIL_DOMAIN: ${VITE_SUPABASE_EMAIL_DOMAIN}
    ports:
      - "80:80"
    restart: unless-stopped
```

## 🔐 Security Considerations

### Environment Variables

- ✅ Never commit `.env` files
- ✅ Use different keys for prod/dev
- ✅ Rotate keys periodically
- ✅ Use platform's secrets management

### Supabase Security

- ✅ Enable RLS on all tables
- ✅ Use anon key (not service role)
- ✅ Configure CORS properly
- ✅ Set JWT expiry time

### Application Security

- ✅ Use HTTPS only
- ✅ Set security headers
- ✅ Enable CSP (Content Security Policy)
- ✅ Disable source maps in production

### Security Headers (nginx)

```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
add_header Content-Security-Policy "default-src 'self' https:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';" always;
```

## 📊 Post-Deployment Checklist

### Functional Testing

- [ ] Application loads correctly
- [ ] Login/logout works
- [ ] All pages accessible
- [ ] User management works
- [ ] Profile page works
- [ ] Settings work
- [ ] Theme switching works
- [ ] Language switching works

### Performance Testing

- [ ] Page load time < 3s
- [ ] First contentful paint < 1.5s
- [ ] Time to interactive < 3s
- [ ] No console errors
- [ ] No 404 errors
- [ ] Images optimized

### Browser Testing

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile browsers

### Monitoring Setup

- [ ] Error tracking (Sentry)
- [ ] Analytics (Google Analytics)
- [ ] Uptime monitoring
- [ ] Performance monitoring

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
          VITE_SUPABASE_EMAIL_DOMAIN: ${{ secrets.VITE_SUPABASE_EMAIL_DOMAIN }}
        run: npm run build
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

## 🎯 Domain Configuration

### Custom Domain (Vercel)

1. **Add domain:**
   - Project Settings → Domains
   - Add your domain
   - Follow DNS instructions

2. **DNS Configuration:**
   ```
   Type: A
   Name: @
   Value: 76.76.21.21

   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

3. **SSL Certificate:**
   - Automatically provisioned
   - Renews automatically

### Subdomain

```
Type: CNAME
Name: barcode
Value: your-project.vercel.app
```

## 📱 PWA Configuration (Future)

### manifest.json

```json
{
  "name": "Barcode Tracking System",
  "short_name": "Barcode",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#2563eb",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### Service Worker

```javascript
// sw.js
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => response || fetch(event.request))
  )
})
```

## 🆘 Rollback Strategy

### Vercel Rollback

```bash
# List deployments
vercel ls

# Rollback to previous deployment
vercel rollback
```

### Manual Rollback

1. **Identify last working commit:**
   ```bash
   git log
   ```

2. **Revert to commit:**
   ```bash
   git revert <commit-hash>
   git push
   ```

3. **Redeploy automatically**

---

**Last Updated:** 2025-11-05
