import { createServerSupabase } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/client'

// Re-export for backward compatibility
export { createServerSupabase as createServerSupabaseClient }

// Browser client (for client-side use only)
let browserSupabase: ReturnType<typeof createClient> | null = null

export function getBrowserSupabase() {
  if (typeof window === 'undefined') {
    throw new Error('Browser Supabase client can only be used in client components')
  }
  if (!browserSupabase) {
    browserSupabase = createClient()
  }
  return browserSupabase
}

/**
 * Get current authenticated user ID (client-side)
 * Returns null if not authenticated
 * Note: Only use this in client components
 */
export async function getCurrentUserId(): Promise<string | null> {
  if (typeof window === 'undefined') {
    throw new Error('getCurrentUserId() can only be used in client components')
  }
  
  const supabase = getBrowserSupabase()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  return user.id
}

/**
 * Get current authenticated user ID (server-side)
 * Use this in API routes and server components
 */
export async function getServerUserId(): Promise<string | null> {
  try {
    const supabase = await createServerSupabase()
    
    // Try getUser first (reads from cookies via SSR client)
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError) {
      console.error('GetUser error:', userError)
      console.error('Error code:', userError.status)
      console.error('Error message:', userError.message)
      return null
    }

    if (!user) {
      console.log('No user found - user is not authenticated')
      return null
    }

    console.log('User authenticated via getUser:', user.id)
    return user.id
  } catch (error) {
    console.error('Error getting server user ID:', error)
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack')
    return null
  }
}

/**
 * Get current user with profile (client-side)
 * Note: Only use this in client components
 * For server-side, use getServerUserId() + getUserProfile()
 */
export async function getCurrentUser() {
  if (typeof window === 'undefined') {
    throw new Error('getCurrentUser() can only be used in client components')
  }
  
  const supabase = getBrowserSupabase()
  const userId = await getCurrentUserId()
  if (!userId) return null

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    console.error('Error getting current user:', error)
    return null
  }

  // Get profile using maybeSingle() to handle missing profiles gracefully
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (profileError) {
    console.error('Error fetching profile:', profileError)
    // Don't fail completely if profile doesn't exist
  }

  return {
    user,
    profile: profile || null,
  }
}

/**
 * Ensure user is authenticated (server-side), throw if not
 * Use this in API routes
 * Returns 401 if user is not authenticated
 */
export async function requireAuth(): Promise<string> {
  const supabase = await createServerSupabase()
  
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    console.error('Authentication failed:', error)
    const authError = new Error('User must be authenticated to perform this action')
    ;(authError as any).status = 401
    throw authError
  }

  return user.id
}

