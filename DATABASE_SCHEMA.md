# Database Schema Analysis & Design

## 📊 Entity Analysis

### Identified Entities

1. **Users/Profiles**
   - Extends Supabase auth.users
   - Stores: email, full_name, avatar_url
   - One-to-many with sessions

2. **Sessions**
   - Training role-play sessions
   - Configuration: goal, persona, industry, tone, objections[]
   - Metadata: status, started_at, ended_at, duration_seconds
   - One-to-many with messages
   - One-to-one with summary

3. **Messages**
   - Conversation messages (user + AI)
   - Fields: role, text, sequence_number, timestamp
   - Ordered by sequence for conversation flow

4. **Session Summaries**
   - AI-generated performance analysis
   - Fields: score (1-10), strengths[], improvements[], summary_text
   - One-to-one with session

5. **Templates**
   - System quick-start templates
   - Stores: name, description, icon, config (JSONB)
   - Many sessions can reference one template

6. **User Templates**
   - User-created custom templates
   - Same structure as system templates
   - Private to each user

## 🔗 Relationships

```
profiles (1) ──< (many) sessions
sessions (1) ──< (many) messages
sessions (1) ──< (1) session_summaries
sessions (many) ──> (1) templates (optional)
profiles (1) ──< (many) user_templates
```

## 📐 Database Design Decisions

### Primary Keys
- All tables use UUID primary keys (except templates which use TEXT id)
- Foreign keys reference UUIDs with CASCADE delete

### Indexes
- User ID indexes for fast user queries
- Session status indexes for filtering
- Composite indexes for common query patterns
- GIN indexes for JSONB and array columns

### Timestamps
- All tables have `created_at` and `updated_at`
- Automatic `updated_at` via triggers
- Timezone-aware (TIMESTAMPTZ)

### Arrays & JSONB
- `sessions.objections` - Array of objection types
- `session_summaries.strengths` - Array of strings
- `session_summaries.improvements` - Array of strings
- `templates.config` - JSONB for flexible configuration
- `user_templates.config` - JSONB for flexible configuration

### Constraints
- Score validation (1-10)
- Unique session_id in summaries (one-to-one)
- Unique sequence_number per session in messages
- Foreign key cascades for data integrity

## 🔐 Security Model

### Row Level Security (RLS)
- Enabled on all user-facing tables
- Policies enforce user ownership
- System templates are publicly readable
- User templates are private

### Policy Patterns
- SELECT: Users can view own data
- INSERT: Users can create own data
- UPDATE: Users can update own data
- DELETE: Users can delete own data

## 📈 Performance Optimizations

1. **Indexes on Foreign Keys** - Fast joins
2. **Composite Indexes** - Optimized common queries (user_id + status + created_at)
3. **GIN Indexes** - Fast JSONB and array queries
4. **Sequence Number Index** - Ordered message retrieval
5. **Status Indexes** - Fast filtering by session status

## 🎯 Data Flow

1. User creates session → `sessions` table
2. Messages exchanged → `messages` table (real-time)
3. Session ends → `sessions.status = 'completed'`, `duration_seconds` calculated
4. Summary generated → `session_summaries` table
5. User views history → Query `sessions` with `user_id` filter

## 🔄 Migration Order

1. **00_init.sql** - Enums (no dependencies)
2. **01_tables.sql** - Tables (depends on enums)
3. **02_indexes.sql** - Indexes (depends on tables)
4. **03_policies.sql** - RLS (depends on tables)
5. **04_seeds.sql** - Data (depends on tables)

## ✅ Validation

- All migrations tested for syntax
- Foreign key relationships verified
- RLS policies cover all access patterns
- Indexes optimized for query patterns
- TypeScript types scaffolded (ready for generation)

