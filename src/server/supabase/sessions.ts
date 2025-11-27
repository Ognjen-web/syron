import { createServerSupabaseClient } from './auth'
import type { Database } from '@/types/supabase'

type Session = Database['public']['Tables']['sessions']['Row']
type SessionInsert = Database['public']['Tables']['sessions']['Insert']
type SessionUpdate = Database['public']['Tables']['sessions']['Update']

/**
 * Create a new training session
 * Must be called from server-side (API route) with authenticated user
 */
export async function createSession(
  session: SessionInsert,
): Promise<Session | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    console.log('Creating session with data:', JSON.stringify(session, null, 2))
    
    // Type assertion needed for enum types
    const { data, error } = await supabase
      .from('sessions')
      .insert(session as any)
      .select()
      .single()

    if (error) {
      console.error('Supabase error creating session:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      console.error('Error details:', error.details)
      console.error('Error hint:', error.hint)
      console.error('Session data that failed:', JSON.stringify(session, null, 2))
      return null
    }

    console.log('Session created successfully:', data?.id)
    return data
  } catch (error) {
    console.error('Exception creating session:', error)
    console.error('Exception stack:', error instanceof Error ? error.stack : 'No stack')
    return null
  }
}

/**
 * Get session by ID
 * Must be called from server-side (API route) with authenticated user
 */
export async function getSession(
  sessionId: string,
): Promise<Session | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    // Use maybeSingle() to handle missing sessions gracefully
    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .maybeSingle()

    if (error) {
      console.error('Error fetching session:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      return null
    }

    return data || null
  } catch (error) {
    console.error('Exception fetching session:', error)
    console.error('Exception stack:', error instanceof Error ? error.stack : 'No stack')
    return null
  }
}

/**
 * List user sessions with pagination
 * Must be called from server-side (API route) with authenticated user
 */
export async function listUserSessions(
  userId: string,
  options?: {
    limit?: number
    offset?: number
    status?: Database['public']['Enums']['session_status']
  },
): Promise<Session[]> {
  try {
    const supabase = await createServerSupabaseClient()
    
    let query = supabase
      .from('sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (options?.status) {
      query = query.eq('status', options.status)
    }

    if (options?.limit) {
      query = query.limit(options.limit)
    }

    if (options?.offset) {
      query = query.range(
        options.offset,
        options.offset + (options.limit || 10) - 1,
      )
    }

    const { data, error } = await query

    if (error) {
      console.error('Error listing user sessions:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Exception listing user sessions:', error)
    return []
  }
}

/**
 * Update session
 * Must be called from server-side (API route) with authenticated user
 */
export async function updateSession(
  sessionId: string,
  updates: SessionUpdate,
): Promise<Session | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('sessions')
      .update(updates as any)
      .eq('id', sessionId)
      .select()
      .single()

    if (error) {
      console.error('Error updating session:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      console.error('Error details:', error.details)
      console.error('Error hint:', error.hint)
      console.error('Session ID:', sessionId)
      console.error('Updates that failed:', JSON.stringify(updates, null, 2))
      return null
    }

    return data
  } catch (error) {
    console.error('Exception updating session:', error)
    console.error('Exception stack:', error instanceof Error ? error.stack : 'No stack')
    return null
  }
}

/**
 * End session and calculate duration
 * Must be called from server-side (API route) with authenticated user
 */
export async function endSession(sessionId: string): Promise<Session | null> {
  try {
    const session = await getSession(sessionId)
    if (!session) return null

    const startedAt = new Date(session.started_at)
    const endedAt = new Date()
    const durationSeconds = Math.floor((endedAt.getTime() - startedAt.getTime()) / 1000)

    return updateSession(sessionId, {
      status: 'completed',
      ended_at: endedAt.toISOString(),
      duration_seconds: durationSeconds,
    })
  } catch (error) {
    console.error('Exception ending session:', error)
    return null
  }
}

