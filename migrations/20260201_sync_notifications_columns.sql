-- Migration: sync/normalize notifications columns
-- Ensures canonical English column names exist and copies values from Spanish variants if present.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- If table doesn't exist, create canonical structure
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  actor_id uuid,
  type text,
  title text,
  message text,
  metadata jsonb DEFAULT '{}'::jsonb,
  "read" boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  related_table text,
  related_id text
);

-- Add canonical columns if missing
ALTER TABLE notifications
  ADD COLUMN IF NOT EXISTS user_id uuid,
  ADD COLUMN IF NOT EXISTS actor_id uuid,
  ADD COLUMN IF NOT EXISTS type text,
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS message text,
  ADD COLUMN IF NOT EXISTS metadata jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS "read" boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS related_table text,
  ADD COLUMN IF NOT EXISTS related_id text;

-- Copy data from Spanish-named columns if they exist
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='tipo') THEN
    UPDATE notifications SET type = tipo WHERE (type IS NULL OR type = '') AND tipo IS NOT NULL;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='titulo') THEN
    UPDATE notifications SET title = titulo WHERE (title IS NULL OR title = '') AND titulo IS NOT NULL;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='mensaje') THEN
    UPDATE notifications SET message = mensaje WHERE (message IS NULL OR message = '') AND mensaje IS NOT NULL;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='leido') THEN
    UPDATE notifications SET is_read = leido WHERE is_read IS NULL AND leido IS NOT NULL;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='referencia_id') THEN
    UPDATE notifications SET related_id = referencia_id::text WHERE (related_id IS NULL OR related_id = '') AND referencia_id IS NOT NULL;
  END IF;
  -- If Spanish columns don't exist but older English variants exist, keep them as-is
END$$;

-- Create helpful indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications (is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications (created_at);

COMMIT;
