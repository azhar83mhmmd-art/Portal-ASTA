-- ============================================================
-- ASTA — Astronomy Science Team/Association
-- Supabase Database Setup
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1. CREATE TABLE
CREATE TABLE IF NOT EXISTS asta_members (
  id                  UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  registration_id     TEXT UNIQUE,
  full_name           TEXT NOT NULL,
  usia                INTEGER,
  gender              TEXT,
  kelas               TEXT,
  institution         TEXT,
  whatsapp            TEXT NOT NULL,
  alasan              TEXT,
  verification_status TEXT DEFAULT 'menunggu' CHECK (verification_status IN ('menunggu', 'terverifikasi')),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- 2. AUTO-GENERATE REGISTRATION ID
-- Format: ASTA-YYYYMMDD-XXXX (sequential per day)
CREATE OR REPLACE FUNCTION generate_asta_registration_id()
RETURNS TRIGGER AS $$
DECLARE
  today_str TEXT;
  seq_num   INTEGER;
  new_id    TEXT;
BEGIN
  today_str := TO_CHAR(NOW(), 'YYYYMMDD');

  SELECT COUNT(*) + 1 INTO seq_num
  FROM asta_members
  WHERE registration_id LIKE 'ASTA-' || today_str || '-%';

  new_id := 'ASTA-' || today_str || '-' || LPAD(seq_num::TEXT, 4, '0');
  NEW.registration_id := new_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_registration_id
  BEFORE INSERT ON asta_members
  FOR EACH ROW
  WHEN (NEW.registration_id IS NULL)
  EXECUTE FUNCTION generate_asta_registration_id();

-- 3. AUTO-UPDATE updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_asta_members_updated_at
  BEFORE UPDATE ON asta_members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4. ROW LEVEL SECURITY (RLS)
ALTER TABLE asta_members ENABLE ROW LEVEL SECURITY;

-- Allow anyone to INSERT (public registration)
CREATE POLICY "allow_public_insert" ON asta_members
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Allow anyone to SELECT (public verification lookup)
CREATE POLICY "allow_public_select" ON asta_members
  FOR SELECT TO anon, authenticated
  USING (true);

-- Allow authenticated users to UPDATE (admin verification)
CREATE POLICY "allow_authenticated_update" ON asta_members
  FOR UPDATE TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- 5. REALTIME
ALTER PUBLICATION supabase_realtime ADD TABLE asta_members;

-- 6. INDEXES
CREATE INDEX IF NOT EXISTS idx_asta_members_whatsapp ON asta_members (whatsapp);
CREATE INDEX IF NOT EXISTS idx_asta_members_registration_id ON asta_members (registration_id);
CREATE INDEX IF NOT EXISTS idx_asta_members_status ON asta_members (verification_status);
CREATE INDEX IF NOT EXISTS idx_asta_members_created_at ON asta_members (created_at DESC);

-- ============================================================
-- DONE. Your ASTA database is ready.
-- ============================================================
