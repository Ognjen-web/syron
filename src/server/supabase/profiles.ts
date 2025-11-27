import { createServerSupabaseClient } from './auth'
import type { Database } from '@/types/supabase'

type Profile = Database['public']['Tables']['profiles']['Row']
type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
type ProfileUpdate = Database['public']['Tables']['profiles']['Update']

/**
 * Get user profile by ID
 * Must be called from server-side (API route) with authenticated user
 */
export async function getUserProfile(userId: string): Promise<Profile | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    // Use maybeSingle() to handle 0 rows gracefully
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()

    if (error) {
      console.error('Error fetching user profile:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      console.error('Error details:', error.details)
      console.error('Error hint:', error.hint)
      return null
    }

    // maybeSingle() returns null if no rows found, which is what we want
    return data || null
  } catch (error) {
    console.error('Exception fetching user profile:', error)
    console.error('Exception stack:', error instanceof Error ? error.stack : 'No stack')
    return null
  }
}

/**
 * Create or update user profile
 * Must be called from server-side (API route) with authenticated user
 */
export async function upsertUserProfile(
  profile: ProfileInsert,
): Promise<Profile | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('profiles')
      .upsert(profile as any, { onConflict: 'id' })
      .select()
      .single()

    if (error) {
      console.error('Error upserting user profile:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      console.error('Error details:', error.details)
      console.error('Error hint:', error.hint)
      console.error('Profile data that failed:', JSON.stringify(profile, null, 2))
      return null
    }

    return data
  } catch (error) {
    console.error('Exception upserting user profile:', error)
    console.error('Exception stack:', error instanceof Error ? error.stack : 'No stack')
    return null
  }
}

/**
 * Update user profile
 * Must be called from server-side (API route) with authenticated user
 */
export async function updateUserProfile(
  userId: string,
  updates: ProfileUpdate,
): Promise<Profile | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('profiles')
      .update(updates as any)
      .eq('id', userId)
      .select()
      .single()

    if (error) {
      console.error('Error updating user profile:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Exception updating user profile:', error)
    return null
  }
}

