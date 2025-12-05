-- ================================================
-- SEED DATA
-- ================================================

-- 1. Create Stations
INSERT INTO public.stations (name, type, description, "order", config) VALUES
('Station Create', 'CREATE', 'Barcode Generation Station', 0, '{"template": "default"}'::jsonb),
('Station A', 'STANDARD', 'Assembly Station', 1, '{"reject_reasons": ["Damaged", "Missing Part"]}'::jsonb),
('Station B', 'PASS', 'Pass-through Station', 2, '{}'::jsonb),
('Station C', 'WAIT', 'Curing Station', 3, '{"waiting_time_minutes": 10}'::jsonb),
('Station D', 'MATCH', 'Final Assembly Match', 4, '{"match_count": 4}'::jsonb)
ON CONFLICT (name) DO UPDATE SET 
  type = EXCLUDED.type,
  config = EXCLUDED.config,
  "order" = EXCLUDED."order";

-- 2. Create Default Route
DO $$
DECLARE
  v_route_id UUID;
  s_create UUID;
  s_a UUID;
  s_b UUID;
  s_c UUID;
  s_d UUID;
BEGIN
  -- Create Route
  INSERT INTO public.routes (name) VALUES ('Main Production Line')
  ON CONFLICT (name) DO UPDATE SET is_active = TRUE
  RETURNING id INTO v_route_id;

  -- Get Station IDs
  SELECT id INTO s_create FROM public.stations WHERE name = 'Station Create';
  SELECT id INTO s_a FROM public.stations WHERE name = 'Station A';
  SELECT id INTO s_b FROM public.stations WHERE name = 'Station B';
  SELECT id INTO s_c FROM public.stations WHERE name = 'Station C';
  SELECT id INTO s_d FROM public.stations WHERE name = 'Station D';

  -- Clear existing steps for this route
  DELETE FROM public.route_steps WHERE route_id = v_route_id;

  -- Insert Steps
  INSERT INTO public.route_steps (route_id, station_id, step_order) VALUES
  (v_route_id, s_create, 0),
  (v_route_id, s_a, 1),
  (v_route_id, s_b, 2),
  (v_route_id, s_c, 3),
  (v_route_id, s_d, 4);
END $$;
