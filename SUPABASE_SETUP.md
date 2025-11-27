# Supabase Database Setup Guide

## 📋 Overview

This project includes a complete Supabase database schema for the AI Appointment Setter Training application. The schema supports:

- User profiles and authentication
- Training sessions with configuration
- Real-time conversation messages
- AI-generated session summaries
- System and user-created templates

## 🗄️ Database Schema

### Entities & Relationships

```
users (Supabase Auth)
  └── profiles (1:1)
       └── sessions (1:many)
            ├── messages (1:many)
            └── session_summaries (1:1)
       └── user_templates (1:many)

templates (system templates, many:many with sessions)
```

### Tables

1. **profiles** - User profile data (extends auth.users)
2. **sessions** - Training session records with configuration
3. **messages** - Conversation messages (user + AI)
4. **session_summaries** - Performance analysis and feedback
5. **templates** - System quick-start templates
6. **user_templates** - User-created custom templates

### Enums

- `training_goal` - book-meeting, handle-objections, improve-tonality, discovery-call
- `prospect_persona` - ceo, founder, head-of-marketing, sales-director, operations-manager, it-manager
- `industry` - saas, ecommerce, healthcare, finance, real-estate, manufacturing, consulting, education
- `prospect_tone` - direct, friendly, skeptical, busy, analytical
- `objection_type` - price, timing, not-interested, send-info, decision-maker, too-busy, competitor, no-budget
- `message_role` - user, ai
- `session_status` - active, completed, abandoned

## 🚀 Setup Instructions

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Note your project URL and anon key

### Step 2: Run Migrations

1. Open Supabase Dashboard → SQL Editor
2. Run migrations in order:
   - `00_init.sql` - Creates enums
   - `01_tables.sql` - Creates tables
   - `02_indexes.sql` - Creates indexes
   - `03_policies.sql` - Sets up RLS
   - `04_seeds.sql` - Seeds default templates

### Step 3: Configure Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Step 4: Generate TypeScript Types

After running migrations, generate types:

```bash
npx supabase gen types typescript --project-id <your-project-id> > src/types/supabase.ts
```

Or use Supabase CLI:

```bash
supabase gen types typescript --local > src/types/supabase.ts
```

### Step 5: Update Supabase Client

Once types are generated, update `src/lib/supabaseClient.ts`:

```typescript
import type { Database } from '@/types/supabase'
export const supabase = createClient<Database>(...)
```

## 📁 File Structure

```
supabase/
  migrations/
    00_init.sql          # Enums
    01_tables.sql        # Tables
    02_indexes.sql       # Indexes
    03_policies.sql      # RLS Policies
    04_seeds.sql         # Seed data
  README.md              # Migration guide

src/
  lib/
    supabaseClient.ts    # Supabase client setup
  server/
    supabase/
      profiles.ts        # Profile operations
      sessions.ts        # Session operations
      messages.ts        # Message operations
      summaries.ts       # Summary operations
      templates.ts       # Template operations
      helpers.ts         # Helper functions
      index.ts           # Exports
  types/
    supabase.ts          # Generated types (placeholder)
```

## 🔒 Security

- **Row Level Security (RLS)** is enabled on all tables
- Users can only access their own data
- System templates are publicly readable
- Service role key required for AI message insertion

## 📊 Repository Functions

All database operations are available in `src/server/supabase/`:

### Profiles
- `getUserProfile(userId)`
- `upsertUserProfile(profile)`
- `updateUserProfile(userId, updates)`

### Sessions
- `createSession(session)`
- `getSession(sessionId)`
- `listUserSessions(userId, options)`
- `updateSession(sessionId, updates)`
- `endSession(sessionId)`

### Messages
- `addMessage(message)`
- `getSessionMessages(sessionId)`
- `addMessages(messages[])`

### Summaries
- `saveSummary(summary)`
- `getSessionSummary(sessionId)`
- `updateSummary(summaryId, updates)`
- `upsertSummary(summary)`

### Templates
- `getSystemTemplates()`
- `getTemplate(templateId)`
- `getUserTemplates(userId)`
- `createUserTemplate(template)`
- `updateUserTemplate(templateId, updates)`
- `deleteUserTemplate(templateId)`

## 🔄 Next Steps

1. ✅ Run all migrations
2. ✅ Set environment variables
3. ✅ Generate TypeScript types
4. ⏳ Implement authentication flow
5. ⏳ Connect Zustand store to Supabase
6. ⏳ Add real-time subscriptions for messages
7. ⏳ Implement session persistence

## 📝 Notes

- All functions use the client-side Supabase instance with RLS
- For server-side operations (API routes), use `createServerClient()`
- Types are currently placeholders - regenerate after running migrations
- The schema supports future features like analytics and progress tracking

