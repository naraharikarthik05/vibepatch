-- VibePatch AI — Agent job orchestration tables
-- Migration 002

CREATE TABLE IF NOT EXISTS agent_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  repository_id UUID REFERENCES repositories(id) ON DELETE SET NULL,
  scan_id UUID REFERENCES scans(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('audit', 'fix', 'batch_audit')),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (
    status IN (
      'queued',
      'cloning',
      'auditing',
      'planning',
      'fixing',
      'verifying',
      'pr_open',
      'failed',
      'completed'
    )
  ),
  input JSONB NOT NULL DEFAULT '{}',
  output JSONB,
  error TEXT,
  attempt INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 3,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES agent_jobs(id) ON DELETE CASCADE,
  step TEXT NOT NULL,
  tool_name TEXT,
  input JSONB,
  output JSONB,
  status TEXT NOT NULL CHECK (status IN ('pending', 'running', 'completed', 'failed')),
  duration_ms INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_jobs_status ON agent_jobs(status);
CREATE INDEX IF NOT EXISTS idx_agent_jobs_user_id ON agent_jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_agent_jobs_repository_id ON agent_jobs(repository_id);
CREATE INDEX IF NOT EXISTS idx_agent_jobs_created_at ON agent_jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_steps_job_id ON agent_steps(job_id);
CREATE INDEX IF NOT EXISTS idx_agent_steps_created_at ON agent_steps(created_at ASC);

CREATE TRIGGER agent_jobs_updated_at
  BEFORE UPDATE ON agent_jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS (permissive for development; tighten in production)
ALTER TABLE agent_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_steps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_select_agent_jobs" ON agent_jobs FOR SELECT USING (true);
CREATE POLICY "anon_insert_agent_jobs" ON agent_jobs FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_update_agent_jobs" ON agent_jobs FOR UPDATE USING (true);
CREATE POLICY "anon_select_agent_steps" ON agent_steps FOR SELECT USING (true);
CREATE POLICY "anon_insert_agent_steps" ON agent_steps FOR INSERT WITH CHECK (true);
