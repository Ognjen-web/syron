-- ============================================
-- 02_indexes.sql
-- Create Indexes for Performance
-- ============================================

-- Profiles Indexes
CREATE INDEX idx_profiles_user_id ON profiles(id);
CREATE INDEX idx_profiles_email ON profiles(email);

-- Sessions Indexes
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_status ON sessions(status);
CREATE INDEX idx_sessions_started_at ON sessions(started_at DESC);
CREATE INDEX idx_sessions_goal ON sessions(goal);
CREATE INDEX idx_sessions_persona ON sessions(persona);
CREATE INDEX idx_sessions_created_at ON sessions(created_at DESC);

-- Composite index for user sessions query
CREATE INDEX idx_sessions_user_status ON sessions(user_id, status, created_at DESC);

-- Messages Indexes
CREATE INDEX idx_messages_session_id ON messages(session_id);
CREATE INDEX idx_messages_created_at ON messages(session_id, created_at);
CREATE INDEX idx_messages_sequence ON messages(session_id, sequence_number);

-- Session Summaries Indexes
CREATE INDEX idx_session_summaries_session_id ON session_summaries(session_id);
CREATE INDEX idx_session_summaries_score ON session_summaries(score);

-- Templates Indexes
CREATE INDEX idx_templates_is_system ON templates(is_system);
CREATE INDEX idx_templates_created_by ON templates(created_by);

-- User Templates Indexes
CREATE INDEX idx_user_templates_user_id ON user_templates(user_id);
CREATE INDEX idx_user_templates_created_at ON user_templates(user_id, created_at DESC);

-- GIN Indexes for JSONB columns
CREATE INDEX idx_templates_config_gin ON templates USING GIN (config);
CREATE INDEX idx_user_templates_config_gin ON user_templates USING GIN (config);

-- GIN Indexes for Array columns
CREATE INDEX idx_sessions_objections_gin ON sessions USING GIN (objections);
CREATE INDEX idx_session_summaries_strengths_gin ON session_summaries USING GIN (strengths);
CREATE INDEX idx_session_summaries_improvements_gin ON session_summaries USING GIN (improvements);

