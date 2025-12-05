-- ================================================
-- BARCODE TRACKING SYSTEM - V2 SCHEMA
-- ================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- 1. ENUMS & TYPES
-- ================================================

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'station_type') THEN
    CREATE TYPE station_type AS ENUM ('CREATE', 'STANDARD', 'PASS', 'WAIT', 'MATCH');
  END IF;
END $$;

-- ================================================
-- 2. TABLES
-- ================================================

-- Stations Table
CREATE TABLE IF NOT EXISTS public.stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  type station_type NOT NULL DEFAULT 'STANDARD',
  config JSONB DEFAULT '{}'::jsonb, -- Stores template, waiting_time, etc.
  "order" INTEGER DEFAULT 0, -- Simple ordering for display
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add new columns if they don't exist (for existing installations)
DO $$ 
BEGIN
  -- Add type column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'stations' AND column_name = 'type') THEN
    ALTER TABLE public.stations ADD COLUMN type station_type NOT NULL DEFAULT 'STANDARD';
  END IF;
  
  -- Add config column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'stations' AND column_name = 'config') THEN
    ALTER TABLE public.stations ADD COLUMN config JSONB DEFAULT '{}'::jsonb;
  END IF;
  
  -- Add order column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'stations' AND column_name = 'order') THEN
    ALTER TABLE public.stations ADD COLUMN "order" INTEGER DEFAULT 0;
  END IF;
END $$;

-- User Profiles Table (Existing but updated)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('admin', 'supervisor', 'operator')),
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  is_protected BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Update existing user_profiles table  
DO $$ 
BEGIN
  -- Add role column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'user_profiles' AND column_name = 'role') THEN
    ALTER TABLE public.user_profiles ADD COLUMN role TEXT DEFAULT 'operator';
    
    -- Migrate is_admin to role if is_admin column exists
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_schema = 'public' AND table_name = 'user_profiles' AND column_name = 'is_admin') THEN
      UPDATE public.user_profiles SET role = CASE WHEN is_admin = TRUE THEN 'admin' ELSE 'operator' END;
      -- Optionally drop is_admin column after migration
      -- ALTER TABLE public.user_profiles DROP COLUMN is_admin;
    END IF;
    
    -- Add constraint
    ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_role_check CHECK (role IN ('admin', 'supervisor', 'operator'));
  END IF;
  
  -- Add is_protected column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' AND table_name = 'user_profiles' AND column_name = 'is_protected') THEN
    ALTER TABLE public.user_profiles ADD COLUMN is_protected BOOLEAN NOT NULL DEFAULT FALSE;
  END IF;
END $$;

-- User Station Assignments (Many-to-Many)
CREATE TABLE IF NOT EXISTS public.user_stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  station_id UUID REFERENCES public.stations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, station_id)
);

-- Records / Production Data
CREATE TABLE IF NOT EXISTS public.records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  serial_number TEXT NOT NULL,
  station_id UUID REFERENCES public.stations(id) ON DELETE SET NULL,
  status TEXT, -- 'GOOD', 'REJECT', 'PASS', 'MATCH_OK', etc.
  data JSONB DEFAULT '{}'::jsonb, -- Stores explanation, sub-barcodes, etc.
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Routes Table (Global Route Definition)
CREATE TABLE IF NOT EXISTS public.routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Route Steps
CREATE TABLE IF NOT EXISTS public.route_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID REFERENCES public.routes(id) ON DELETE CASCADE,
  station_id UUID REFERENCES public.stations(id) ON DELETE CASCADE,
  step_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(route_id, step_order)
);

-- ================================================
-- 3. INDEXES
-- ================================================

CREATE INDEX IF NOT EXISTS idx_records_serial ON public.records(serial_number);
CREATE INDEX IF NOT EXISTS idx_records_station ON public.records(station_id);
CREATE INDEX IF NOT EXISTS idx_records_created_at ON public.records(created_at);
CREATE INDEX IF NOT EXISTS idx_user_stations_user ON public.user_stations(user_id);

-- ================================================
-- 4. RLS POLICIES
-- ================================================

ALTER TABLE public.stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.route_steps ENABLE ROW LEVEL SECURITY;

-- Stations: Visible to all active users
DROP POLICY IF EXISTS "Stations visible to active users" ON public.stations;
CREATE POLICY "Stations visible to active users" ON public.stations
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_active = TRUE));

-- Stations: Only admins/supervisors can modify
DROP POLICY IF EXISTS "Admins can modify stations" ON public.stations;
CREATE POLICY "Admins can modify stations" ON public.stations
  USING (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'supervisor') AND is_active = TRUE));

-- User Profiles: View own or admin/supervisor views all
DROP POLICY IF EXISTS "View profiles" ON public.user_profiles;
CREATE POLICY "View profiles" ON public.user_profiles
  FOR SELECT USING (
    id = auth.uid() OR 
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'supervisor') AND is_active = TRUE)
  );

-- User Profiles: Update own (if active) or admin/supervisor updates all
DROP POLICY IF EXISTS "Update profiles" ON public.user_profiles;
CREATE POLICY "Update profiles" ON public.user_profiles
  FOR UPDATE USING (
    (id = auth.uid() AND is_active = TRUE) OR 
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'supervisor') AND is_active = TRUE)
  );

-- User Stations: Admins/Supervisors manage, Users view their own
DROP POLICY IF EXISTS "Admins manage assignments" ON public.user_stations;
CREATE POLICY "Admins manage assignments" ON public.user_stations
  USING (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'supervisor') AND is_active = TRUE));

DROP POLICY IF EXISTS "Users view own assignments" ON public.user_stations;
CREATE POLICY "Users view own assignments" ON public.user_stations
  FOR SELECT USING (user_id = auth.uid());

-- Records: Users can view/insert if they have access to the station OR are admin
-- For simplicity, active users can view all records for now, or restrict to assigned stations.
-- Let's restrict to assigned stations + Admins.
DROP POLICY IF EXISTS "View records" ON public.records;
CREATE POLICY "View records" ON public.records
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'supervisor') AND is_active = TRUE) OR
    EXISTS (SELECT 1 FROM public.user_stations WHERE user_id = auth.uid() AND station_id = public.records.station_id)
  );

DROP POLICY IF EXISTS "Insert records" ON public.records;
CREATE POLICY "Insert records" ON public.records
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'supervisor') AND is_active = TRUE) OR
    EXISTS (SELECT 1 FROM public.user_stations WHERE user_id = auth.uid() AND station_id = station_id)
  );

-- Routes: Visible to all active users, managed by admins
DROP POLICY IF EXISTS "View routes" ON public.routes;
CREATE POLICY "View routes" ON public.routes
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_active = TRUE));

DROP POLICY IF EXISTS "Manage routes" ON public.routes;
CREATE POLICY "Manage routes" ON public.routes
  USING (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'supervisor') AND is_active = TRUE));

DROP POLICY IF EXISTS "View route steps" ON public.route_steps;
CREATE POLICY "View route steps" ON public.route_steps
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_active = TRUE));

DROP POLICY IF EXISTS "Manage route steps" ON public.route_steps;
CREATE POLICY "Manage route steps" ON public.route_steps
  USING (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'supervisor') AND is_active = TRUE));

-- ================================================
-- 5. TRIGGERS & FUNCTIONS
-- ================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_stations_updated_at ON public.stations;
CREATE TRIGGER update_stations_updated_at BEFORE UPDATE ON public.stations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON public.user_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Handle new user (same as before)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, username, full_name, role, is_active)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'operator'),
    FALSE
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Re-create trigger if not exists (safe to drop and create)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
