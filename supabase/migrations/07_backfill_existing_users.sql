-- ============================================
-- 07_backfill_existing_users.sql
-- Backfill profiles for existing users (optional)
-- Run this if you have existing users without profiles
-- ============================================

-- Insert profiles for any existing auth.users that don't have a profile yet
INSERT INTO public.profiles (id, email, created_at, updated_at)
SELECT 
  u.id,
  u.email,
  u.created_at,
  NOW()
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- Verify the backfill
DO $$
DECLARE
  missing_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO missing_count
  FROM auth.users u
  LEFT JOIN public.profiles p ON u.id = p.id
  WHERE p.id IS NULL;
  
  IF missing_count > 0 THEN
    RAISE WARNING 'There are still % users without profiles', missing_count;
  ELSE
    RAISE NOTICE 'All users now have profiles';
  END IF;
END $$;

