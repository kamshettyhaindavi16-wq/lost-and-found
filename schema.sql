-- The Lost & Found Detective — PostgreSQL / Supabase Database Schema

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'admin', 'staff')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE lost_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  lost_location TEXT NOT NULL,
  lost_date DATE NOT NULL,
  lost_time TEXT,
  distinguishing_features TEXT NOT NULL, -- Kept private for verification
  status TEXT NOT NULL DEFAULT 'Report Submitted',
  ai_extracted_tags JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE found_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  visual_description TEXT NOT NULL,
  found_location TEXT NOT NULL,
  found_date DATE NOT NULL,
  found_time TEXT,
  additional_observations TEXT, -- Kept private until verified
  status TEXT NOT NULL DEFAULT 'Report Submitted',
  ai_extracted_tags JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE item_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_type TEXT NOT NULL CHECK (item_type IN ('lost', 'found')),
  item_id UUID NOT NULL,
  image_url TEXT NOT NULL,
  ai_description TEXT,
  dominant_colors JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lost_item_id UUID REFERENCES lost_items(id) ON DELETE CASCADE,
  found_item_id UUID REFERENCES found_items(id) ON DELETE CASCADE,
  confidence_score INTEGER NOT NULL CHECK (confidence_score BETWEEN 0 AND 100),
  confidence_level TEXT NOT NULL CHECK (confidence_level IN ('High', 'Medium', 'Low')),
  match_reasons JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'Potential Match Found',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE verification_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES ai_matches(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  expected_answer_hint TEXT NOT NULL
);

CREATE TABLE verification_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES ai_matches(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  verification_score INTEGER NOT NULL,
  passed BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE recovery_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES ai_matches(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES users(id),
  handover_location TEXT,
  handover_notes TEXT,
  recovered_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE agent_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_name TEXT NOT NULL,
  action TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE admin_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES users(id),
  action_type TEXT NOT NULL,
  target_id UUID,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
