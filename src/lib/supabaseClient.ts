/**
 * @deprecated Use createClient() from '@/lib/supabase/client' instead
 * This file is kept for backward compatibility
 */
import { createClient } from '@/lib/supabase/client'

// Re-export browser client for backward compatibility
export const supabase = typeof window !== 'undefined' ? createClient() : null

// Re-export server client (deprecated - use createServerSupabase from '@/lib/supabase/server')
export { createServerSupabase as createServerClient } from '@/lib/supabase/server'

