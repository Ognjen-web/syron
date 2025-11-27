# Supabase Database Schema

This directory contains SQL migrations for the Syron AI Appointment Setter Training application.

## Migration Files

1. **00_init.sql** - Creates all PostgreSQL enums (training_goal, prospect_persona, industry, etc.)
2. **01_tables.sql** - Creates all database tables (profiles, sessions, messages, summaries, templates)
3. **02_indexes.sql** - Creates performance indexes for queries
4. **03_policies.sql** - Sets up Row Level Security (RLS) policies
5. **04_seeds.sql** - Seeds default system templates
6. **05_trigger_profiles.sql** - Creates trigger to auto-create profiles when users sign up
7. **06_verify_profiles.sql** - Verification script for trigger and function

## Running Migrations

### Using Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run each migration file in order (00 → 01 → 02 → 03 → 04 → 05 → 06)

### Using Supabase CLI

```bash
# If using Supabase CLI locally
supabase db reset

# Or apply migrations manually
supabase migration up
```

### Manual Application

Copy and paste each SQL file content into the Supabase SQL Editor and execute in order.

## Database Schema Overview

### Tables

- **profiles** - User profiles (extends auth.users)
- **sessions** - Training session records
- **messages** - Conversation messages (user + AI)
- **session_summaries** - AI-generated performance summaries
- **templates** - System and user-created training templates
- **user_templates** - User's custom saved templates

### Relationships

- `profiles` ← `sessions` (one-to-many)
- `sessions` ← `messages` (one-to-many)
- `sessions` ← `session_summaries` (one-to-one)
- `sessions` → `templates` (many-to-one, optional)
- `profiles` ← `user_templates` (one-to-many)

### Security

All tables have Row Level Security (RLS) enabled. Users can only access their own data.

## Environment Variables

Add these to your `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## Next Steps

1. Run all migrations in order
2. Verify RLS policies are active
3. Test authentication flow
4. Generate TypeScript types: `npx supabase gen types typescript --project-id <id> > src/types/supabase.ts`

