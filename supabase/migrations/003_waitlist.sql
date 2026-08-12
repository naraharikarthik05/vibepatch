-- VibePatch AI — Waitlist for private beta features (auto-fix, Pro plan)
CREATE TABLE IF NOT EXISTS waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email TEXT NOT NULL,
  scanned_url TEXT NOT NULL,
  feature TEXT NOT NULL DEFAULT 'auto_fix',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_waitlist_user_id ON waitlist(user_id);
CREATE INDEX IF NOT EXISTS idx_waitlist_created_at ON waitlist(created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_waitlist_user_url_feature
  ON waitlist(user_id, scanned_url, feature);

ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_insert_own_waitlist" ON waitlist
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_select_own_waitlist" ON waitlist
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "service_role_all_waitlist" ON waitlist
  FOR ALL USING (auth.role() = 'service_role');
