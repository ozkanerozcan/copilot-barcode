# Database Schema - Complete Documentation

## 🗄️ Database Overview

**Database Type:** PostgreSQL 15  
**Hosted On:** Supabase  
**Character Set:** UTF8  
**Timezone:** UTC  
**Backup:** Automatic daily backups by Supabase

## 📊 Entity Relationship Diagram (ERD)

```
┌─────────────────┐
│   auth.users    │ (Managed by Supabase)
│─────────────────│
│ id (UUID) PK    │
│ email           │
│ encrypted_password │
│ created_at      │
│ updated_at      │
└────────┬────────┘
         │
         │ 1:1
         │
         ▼
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│ user_profiles   │         │  user_stations   │         │    stations     │
│─────────────────│         │──────────────────│         │─────────────────│
│ id (UUID) PK    │◀───┐    │ id (UUID) PK     │    ┌───▶│ id (UUID) PK    │
│ username UNIQUE │    └────│ user_id FK       │────┘    │ name UNIQUE     │
│ full_name       │         │ station_id FK    │         │ description     │
│ role ENUM       │         │ created_at       │         │ created_at      │
│ is_active BOOL  │         └──────────────────┘         │ updated_at      │
│ is_protected    │              (Many-to-Many)          └─────────────────┘
│ created_at      │
│ updated_at      │
└─────────────────┘
```

## 📋 Tables

### 1. auth.users (Supabase Managed)

This table is automatically managed by Supabase Auth. We don't directly insert/update this table.

**Schema:**
```sql
auth.users (
  id                 UUID PRIMARY KEY,
  email              TEXT UNIQUE NOT NULL,
  encrypted_password TEXT NOT NULL,
  email_confirmed_at TIMESTAMP WITH TIME ZONE,
  created_at         TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at         TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  raw_user_meta_data JSONB,
  -- ... other Supabase auth fields
)
```

**Important Fields:**
- `id`: User's unique identifier (used as FK in user_profiles)
- `email`: User's email (we use username@barcodetracking.com format)
- `raw_user_meta_data`: Stores additional user data during signup

**Access:**
- Read-only from our application
- Modified via Supabase Auth API
- Automatic password hashing and security

### 2. user_profiles

Stores extended user information and role assignments.

**Schema:**
```sql
CREATE TABLE user_profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username   TEXT NOT NULL UNIQUE,
  full_name  TEXT,
  station    UUID REFERENCES stations(id) ON DELETE SET NULL,
  is_admin   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Field Details:**

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | UUID | NO | - | Primary key, references auth.users(id) |
| `username` | TEXT | NO | - | Unique username, extracted from email |
| `full_name` | TEXT | YES | NULL | User's full name |
| `station` | UUID | YES | NULL | Foreign key to stations table |
| `is_admin` | BOOLEAN | NO | FALSE | Role flag (true=Admin, false=Operator) |
| `created_at` | TIMESTAMPTZ | NO | NOW() | Profile creation timestamp |
| `updated_at` | TIMESTAMPTZ | NO | NOW() | Last update timestamp |

**Constraints:**
- `PRIMARY KEY (id)`
- `FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE`
- `FOREIGN KEY (station) REFERENCES stations(id) ON DELETE SET NULL`
- `UNIQUE (username)`

**Indexes:**
```sql
-- Automatic indexes
CREATE UNIQUE INDEX user_profiles_pkey ON user_profiles(id);
CREATE UNIQUE INDEX user_profiles_username_key ON user_profiles(username);

-- Performance indexes
CREATE INDEX idx_user_profiles_station ON user_profiles(station);
CREATE INDEX idx_user_profiles_is_admin ON user_profiles(is_admin);
```

**On Delete Behaviors:**
- `ON DELETE CASCADE` from auth.users: When auth user is deleted, profile is automatically deleted
- `ON DELETE SET NULL` from stations: When station is deleted, user's station field is set to NULL

### 3. stations

Stores station/workstation information where operators work.

**Schema:**
```sql
CREATE TABLE stations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Field Details:**

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | UUID | NO | gen_random_uuid() | Primary key, auto-generated |
| `name` | TEXT | NO | - | Station name (unique) |
| `description` | TEXT | YES | NULL | Station description |
| `created_at` | TIMESTAMPTZ | NO | NOW() | Station creation timestamp |
| `updated_at` | TIMESTAMPTZ | NO | NOW() | Last update timestamp |

**Constraints:**
- `PRIMARY KEY (id)`
- `UNIQUE (name)`

**Indexes:**
```sql
CREATE UNIQUE INDEX stations_pkey ON stations(id);
CREATE UNIQUE INDEX stations_name_key ON stations(name);
```

**Sample Data:**
```sql
INSERT INTO stations (name, description) VALUES
  ('Station A', 'Main production line station'),
  ('Station B', 'Quality control station'),
  ('Station C', 'Packaging station');
```

## 🔧 Database Functions

### 1. extract_username_from_email()

Automatically extracts username from email when creating user profiles.

**Function:**
```sql
CREATE OR REPLACE FUNCTION extract_username_from_email()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.username IS NULL OR NEW.username = '' THEN
    NEW.username := split_part(NEW.email, '@', 1);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

**Purpose:** Extract `admin` from `admin@barcodetracking.com`

**Trigger:**
```sql
CREATE TRIGGER set_username_from_email
BEFORE INSERT ON user_profiles
FOR EACH ROW
WHEN (NEW.username IS NULL OR NEW.username = '')
EXECUTE FUNCTION extract_username_from_email();
```

### 2. handle_new_user()

Automatically creates user profile when auth user is created.

**Function:**
```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, username, full_name, is_admin)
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
    )
  );
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    -- If username already exists, append user id
    INSERT INTO public.user_profiles (id, username, full_name, is_admin)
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
      )
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**Purpose:**
1. Automatically create user_profiles when user signs up
2. Extract username from email
3. Handle duplicate usernames by appending UUID
4. Use metadata from signup (username, full_name, is_admin)

**Trigger:**
```sql
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

### 3. update_updated_at_column()

Automatically updates the `updated_at` timestamp on record updates.

**Function:**
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

**Triggers:**
```sql
-- For user_profiles
CREATE TRIGGER update_user_profiles_updated_at
BEFORE UPDATE ON user_profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- For stations
CREATE TRIGGER update_stations_updated_at
BEFORE UPDATE ON stations
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
```

## 🔐 Row Level Security (RLS)

All tables have RLS enabled for security.

### user_profiles Policies

#### 1. SELECT (Read)
```sql
CREATE POLICY "Users can view profiles"
ON user_profiles FOR SELECT
USING (
  auth.uid() = id OR                    -- User can view own profile
  EXISTS (                              -- OR user is admin
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  )
);
```

**Who can read:**
- ✅ User can read their own profile
- ✅ Admin can read all profiles
- ❌ Operator cannot read other operator profiles

#### 2. INSERT (Create)
```sql
CREATE POLICY "Admins can insert profiles"
ON user_profiles FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  )
);
```

**Who can create:**
- ✅ Admin can create new profiles
- ❌ Operator cannot create profiles
- ❌ Unauthenticated users cannot create profiles

#### 3. UPDATE (Modify)
```sql
CREATE POLICY "Users can update profiles"
ON user_profiles FOR UPDATE
USING (
  auth.uid() = id OR                    -- User can update own profile
  EXISTS (                              -- OR user is admin
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  )
);
```

**Who can update:**
- ✅ User can update their own profile
- ✅ Admin can update any profile
- ❌ Operator cannot update other profiles

#### 4. DELETE (Remove)
```sql
CREATE POLICY "Admins can delete profiles"
ON user_profiles FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  )
);
```

**Who can delete:**
- ✅ Admin can delete any profile
- ❌ Operator cannot delete profiles
- ❌ User cannot delete their own profile

### stations Policies

#### 1. SELECT (Read)
```sql
CREATE POLICY "Users can view stations"
ON stations FOR SELECT
USING (auth.uid() IS NOT NULL);
```

**Who can read:**
- ✅ All authenticated users can view stations
- ❌ Unauthenticated users cannot view

#### 2. INSERT (Create)
```sql
CREATE POLICY "Admins can insert stations"
ON stations FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  )
);
```

**Who can create:**
- ✅ Admin can create stations
- ❌ Operator cannot create stations

#### 3. UPDATE (Modify)
```sql
CREATE POLICY "Admins can update stations"
ON stations FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  )
);
```

**Who can update:**
- ✅ Admin can update stations
- ❌ Operator cannot update stations

#### 4. DELETE (Remove)
```sql
CREATE POLICY "Admins can delete stations"
ON stations FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  )
);
```

**Who can delete:**
- ✅ Admin can delete stations
- ❌ Operator cannot delete stations

## 🔍 Common Queries

### User Queries

**Get user profile with station:**
```sql
SELECT 
  up.id,
  up.username,
  up.full_name,
  up.is_admin,
  s.name as station_name,
  s.description as station_description
FROM user_profiles up
LEFT JOIN stations s ON up.station = s.id
WHERE up.id = 'user-uuid';
```

**Get all operators:**
```sql
SELECT * FROM user_profiles 
WHERE is_admin = FALSE
ORDER BY username;
```

**Get all admins:**
```sql
SELECT * FROM user_profiles 
WHERE is_admin = TRUE
ORDER BY username;
```

**Get users by station:**
```sql
SELECT 
  up.username,
  up.full_name,
  s.name as station_name
FROM user_profiles up
INNER JOIN stations s ON up.station = s.id
WHERE s.id = 'station-uuid';
```

### Station Queries

**Get all stations with user count:**
```sql
SELECT 
  s.id,
  s.name,
  s.description,
  COUNT(up.id) as user_count
FROM stations s
LEFT JOIN user_profiles up ON up.station = s.id
GROUP BY s.id, s.name, s.description
ORDER BY s.name;
```

**Get stations with no users:**
```sql
SELECT s.*
FROM stations s
LEFT JOIN user_profiles up ON up.station = s.id
WHERE up.id IS NULL;
```

## 📈 Future Tables (Planned)

### barcodes
```sql
CREATE TABLE barcodes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code        TEXT NOT NULL UNIQUE,
  product_id  UUID,
  status      TEXT DEFAULT 'active',
  created_by  UUID REFERENCES user_profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### barcode_scans
```sql
CREATE TABLE barcode_scans (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barcode_id  UUID REFERENCES barcodes(id),
  scanned_by  UUID REFERENCES user_profiles(id),
  station_id  UUID REFERENCES stations(id),
  scan_time   TIMESTAMPTZ DEFAULT NOW(),
  metadata    JSONB
);
```

### notifications
```sql
CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES user_profiles(id),
  title       TEXT NOT NULL,
  message     TEXT,
  read        BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

## 🔧 Maintenance

### Regular Tasks

**Vacuum (Automatic by Supabase):**
- Cleans up dead rows
- Updates statistics
- Prevents bloat

**Analyze (Automatic by Supabase):**
- Updates query planner statistics
- Improves query performance

**Backup (Automatic by Supabase):**
- Daily automatic backups
- Point-in-time recovery
- 7-day retention (free tier)

### Manual Tasks

**Check for unused indexes:**
```sql
SELECT schemaname, tablename, indexname
FROM pg_indexes
WHERE schemaname = 'public';
```

**Check table sizes:**
```sql
SELECT 
  table_name,
  pg_size_pretty(pg_total_relation_size(quote_ident(table_name))) as size
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY pg_total_relation_size(quote_ident(table_name)) DESC;
```

## 📊 Database Performance

### Current Performance
- Tables: 2 (user_profiles, stations)
- Indexes: 6 (including automatic)
- Functions: 3
- Triggers: 5
- Policies: 8

### Optimization Strategies
1. **Indexes on foreign keys** - Already implemented
2. **Composite indexes** - Will add as needed
3. **Partial indexes** - For filtered queries
4. **Query optimization** - Use EXPLAIN ANALYZE
5. **Connection pooling** - Handled by Supabase

---

## 🏢 Stations Management

### Frontend Integration

The stations table is now fully integrated with the frontend application through the following components:

#### 1. Stations Page (`/src/pages/Stations.jsx`)
- **Purpose**: Main stations management interface for administrators
- **Features**:
  - List all stations with user counts
  - Search and filter functionality
  - Statistics cards (total, active, with users, empty)
  - Create, edit, and delete operations (admin only)
  - Read-only view for supervisors
- **Access Control**:
  - Admins: Full CRUD operations
  - Supervisors: Read-only access
  - Operators: No access (redirected)

#### 2. Station Edit Page (`/src/pages/StationEdit.jsx`)
- **Purpose**: Create and edit station forms
- **Features**:
  - Form validation (name required, description optional)
  - Duplicate name checking
  - Character limits (name: 2-100, description: 0-500)
  - Error handling and user feedback
- **Routes**:
  - `/stations/create` - Create new station
  - `/stations/:id/edit` - Edit existing station

#### 3. Navigation Integration
- Added to sidebar menu with MapPin icon
- Requires admin privileges for access
- Internationalized labels

### Database Operations

#### Create Station
```sql
INSERT INTO stations (name, description)
VALUES ('Station Name', 'Optional description');
```

#### Read Stations
```sql
-- Get all stations with user counts
SELECT
  s.*,
  COUNT(us.user_id) as user_count
FROM stations s
LEFT JOIN user_stations us ON s.id = us.station_id
GROUP BY s.id
ORDER BY s.name;
```

#### Update Station
```sql
UPDATE stations
SET name = 'New Name', description = 'New description'
WHERE id = 'station-uuid';
```

#### Delete Station
```sql
DELETE FROM stations
WHERE id = 'station-uuid'
AND NOT EXISTS (
  SELECT 1 FROM user_stations
  WHERE station_id = 'station-uuid'
);
```

### Security Policies

#### Row Level Security (RLS)
- **SELECT**: All authenticated users can view stations
- **INSERT**: Only admins can create stations
- **UPDATE**: Only admins can update stations
- **DELETE**: Only admins can delete stations

#### Triggers
- `assign_new_station_to_privileged_users`: Auto-assigns new stations to admin/supervisor users
- `update_stations_updated_at`: Auto-updates timestamp on changes

### Frontend-Backend Integration

#### API Endpoints
- `GET /stations` - Fetch all stations with user counts
- `POST /stations` - Create new station
- `PUT /stations/:id` - Update existing station
- `DELETE /stations/:id` - Delete station

#### Error Handling
- Duplicate station names
- Stations with assigned users cannot be deleted
- Network timeout handling
- Permission denied responses

#### Performance Considerations
- Efficient queries with user count aggregation
- Client-side filtering for search
- Loading states during operations
- Optimistic updates for better UX

---

**Last Updated:** 2025-11-14
