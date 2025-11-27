# Profile Auto-Creation Trigger Setup

## Overview

This migration automatically creates a profile in `public.profiles` whenever a new user signs up in `auth.users`. This ensures that every authenticated user has a corresponding profile row.

## Migration Files

### 05_trigger_profiles.sql

Creates:
- **Function**: `handle_new_user()` - Automatically inserts a profile when a user is created
- **Trigger**: `on_auth_user_created` - Fires AFTER INSERT on `auth.users`

**Key Features:**
- Uses `SECURITY DEFINER` to bypass RLS (required for trigger functions)
- Includes `ON CONFLICT DO NOTHING` to prevent duplicate inserts
- Automatically sets `created_at` and `updated_at` timestamps
- Copies `email` from `auth.users` to `profiles`

### 06_verify_profiles.sql

Verification script that checks:
- Trigger exists
- Function exists
- RLS is enabled on profiles table

### 07_backfill_existing_users.sql (Optional)

If you have existing users without profiles, run this to backfill:
- Inserts profiles for all existing `auth.users` that don't have a profile
- Safe to run multiple times (uses `ON CONFLICT DO NOTHING`)

## How It Works

1. User signs up via `supabase.auth.signUp()`
2. Supabase creates a row in `auth.users`
3. Trigger `on_auth_user_created` fires automatically
4. Function `handle_new_user()` executes
5. New row is inserted into `public.profiles` with:
   - `id` = user's UUID
   - `email` = user's email
   - `created_at` = NOW()
   - `updated_at` = NOW()

## RLS Policies

The trigger function uses `SECURITY DEFINER`, which means it runs with the privileges of the function owner (typically the database superuser). This allows it to bypass RLS and insert the profile even though RLS is enabled.

The existing RLS policies remain:
- Users can SELECT their own profile
- Users can UPDATE their own profile
- Users can INSERT their own profile (for manual inserts if needed)

## Verification

After running the migration, verify:

```sql
-- Check trigger exists
SELECT tgname FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- Check function exists
SELECT proname FROM pg_proc WHERE proname = 'handle_new_user';

-- Test: Create a test user and verify profile is created
-- (Use Supabase Auth UI or your app)
```

## Troubleshooting

### Profile not created after signup

1. Check if trigger exists:
   ```sql
   SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
   ```

2. Check function exists:
   ```sql
   SELECT * FROM pg_proc WHERE proname = 'handle_new_user';
   ```

3. Check for errors in Supabase logs (Dashboard → Logs → Postgres Logs)

4. Verify RLS is not blocking (trigger uses SECURITY DEFINER, so it shouldn't)

### Duplicate profile errors

The trigger includes `ON CONFLICT DO NOTHING`, so duplicate inserts are prevented. If you see errors, check:
- Is the trigger firing multiple times?
- Are there multiple triggers on `auth.users`?

### Existing users without profiles

Run the backfill migration:
```sql
-- Run 07_backfill_existing_users.sql
```

## Code Changes

The signup page (`src/app/auth/signup/page.tsx`) no longer manually creates profiles. The trigger handles it automatically.

## Testing

1. Sign up a new user
2. Check `public.profiles` table - should see new row
3. Verify profile data matches user data
4. Test that `useUser()` hook can fetch the profile

