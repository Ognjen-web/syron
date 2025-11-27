-- ============================================
-- 03_policies.sql
-- Row Level Security (RLS) Policies
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_templates ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Profiles Policies
-- ============================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Allow trigger to insert profiles (SECURITY DEFINER function handles this)
-- Note: The trigger function uses SECURITY DEFINER, so it can insert without RLS
-- But we keep this policy for manual inserts if needed
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================
-- Sessions Policies
-- ============================================

-- Users can view their own sessions
CREATE POLICY "Users can view own sessions"
  ON sessions FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own sessions
CREATE POLICY "Users can create own sessions"
  ON sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own sessions
CREATE POLICY "Users can update own sessions"
  ON sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own sessions
CREATE POLICY "Users can delete own sessions"
  ON sessions FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- Messages Policies
-- ============================================

-- Users can view messages from their own sessions
CREATE POLICY "Users can view own session messages"
  ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM sessions
      WHERE sessions.id = messages.session_id
      AND sessions.user_id = auth.uid()
    )
  );

-- Users can insert messages to their own sessions
CREATE POLICY "Users can insert messages to own sessions"
  ON messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM sessions
      WHERE sessions.id = messages.session_id
      AND sessions.user_id = auth.uid()
    )
  );

-- Service role can insert messages (for AI responses)
-- Note: This requires service role key, not anon key
-- For production, consider using a function with SECURITY DEFINER

-- ============================================
-- Session Summaries Policies
-- ============================================

-- Users can view summaries of their own sessions
CREATE POLICY "Users can view own session summaries"
  ON session_summaries FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM sessions
      WHERE sessions.id = session_summaries.session_id
      AND sessions.user_id = auth.uid()
    )
  );

-- Users can create summaries for their own sessions
CREATE POLICY "Users can create summaries for own sessions"
  ON session_summaries FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM sessions
      WHERE sessions.id = session_summaries.session_id
      AND sessions.user_id = auth.uid()
    )
  );

-- Users can update summaries of their own sessions
CREATE POLICY "Users can update own session summaries"
  ON session_summaries FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM sessions
      WHERE sessions.id = session_summaries.session_id
      AND sessions.user_id = auth.uid()
    )
  );

-- ============================================
-- Templates Policies
-- ============================================

-- Everyone can view system templates
CREATE POLICY "Anyone can view system templates"
  ON templates FOR SELECT
  USING (is_system = true);

-- Only creators can view their own custom templates
CREATE POLICY "Users can view own custom templates"
  ON templates FOR SELECT
  USING (
    is_system = false
    AND created_by = auth.uid()
  );

-- Only service role can insert system templates
-- (Handled via service role, not RLS policy)

-- ============================================
-- User Templates Policies
-- ============================================

-- Users can view their own templates
CREATE POLICY "Users can view own user templates"
  ON user_templates FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own templates
CREATE POLICY "Users can create own user templates"
  ON user_templates FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own templates
CREATE POLICY "Users can update own user templates"
  ON user_templates FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own templates
CREATE POLICY "Users can delete own user templates"
  ON user_templates FOR DELETE
  USING (auth.uid() = user_id);

