-- Fix migration: ensure "read" column exists on notifications and create indexes

-- If the table already exists but doesn't have the column, add it safely
-- Add `is_read` canonical column (avoid reserved word issues) and keep compatibility
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS is_read boolean DEFAULT false;

-- Ensure indexes exist
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications (is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications (created_at);
