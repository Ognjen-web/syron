-- ============================================
-- 00_init.sql
-- Initialize Enums and Types
-- ============================================

-- Training Goal Enum
CREATE TYPE training_goal AS ENUM (
  'book-meeting',
  'handle-objections',
  'improve-tonality',
  'discovery-call'
);

-- Prospect Persona Enum
CREATE TYPE prospect_persona AS ENUM (
  'ceo',
  'founder',
  'head-of-marketing',
  'sales-director',
  'operations-manager',
  'it-manager'
);

-- Industry Enum
CREATE TYPE industry AS ENUM (
  'saas',
  'ecommerce',
  'healthcare',
  'finance',
  'real-estate',
  'manufacturing',
  'consulting',
  'education'
);

-- Prospect Tone Enum
CREATE TYPE prospect_tone AS ENUM (
  'direct',
  'friendly',
  'skeptical',
  'busy',
  'analytical'
);

-- Objection Type Enum
CREATE TYPE objection_type AS ENUM (
  'price',
  'timing',
  'not-interested',
  'send-info',
  'decision-maker',
  'too-busy',
  'competitor',
  'no-budget'
);

-- Message Role Enum
CREATE TYPE message_role AS ENUM (
  'user',
  'ai'
);

-- Session Status Enum
CREATE TYPE session_status AS ENUM (
  'active',
  'completed',
  'abandoned'
);

