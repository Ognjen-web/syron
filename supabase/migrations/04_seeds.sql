-- ============================================
-- 04_seeds.sql
-- Seed Default Data
-- ============================================

-- Insert System Templates
INSERT INTO templates (id, name, description, icon, is_system, config) VALUES
(
  'cold-call',
  'Cold Call Opener',
  'Practice your opening pitch',
  '📞',
  true,
  '{
    "goal": "book-meeting",
    "persona": "sales-director",
    "industry": "saas",
    "tone": "busy",
    "objections": ["not-interested", "too-busy"]
  }'::jsonb
),
(
  'demo-confirm',
  'Demo Confirmation',
  'Confirm and set expectations',
  '✅',
  true,
  '{
    "goal": "book-meeting",
    "persona": "head-of-marketing",
    "industry": "ecommerce",
    "tone": "friendly",
    "objections": ["timing", "send-info"]
  }'::jsonb
),
(
  'pricing-objection',
  'Pricing Objection',
  'Handle cost concerns',
  '💰',
  true,
  '{
    "goal": "handle-objections",
    "persona": "founder",
    "industry": "saas",
    "tone": "skeptical",
    "objections": ["price", "no-budget", "competitor"]
  }'::jsonb
),
(
  'meeting-scheduling',
  'Meeting Scheduling',
  'Get time on the calendar',
  '📅',
  true,
  '{
    "goal": "book-meeting",
    "persona": "ceo",
    "industry": "consulting",
    "tone": "direct",
    "objections": ["too-busy", "timing", "decision-maker"]
  }'::jsonb
)
ON CONFLICT (id) DO NOTHING;

