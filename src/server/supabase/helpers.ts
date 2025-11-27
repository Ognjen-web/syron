import { createServerSupabaseClient } from './auth'
import { upsertUserProfile, getUserProfile } from './profiles'

/**
 * Create a profile when a user signs up
 * This should be called from a Supabase database trigger or edge function
 * Note: This is now handled automatically by the database trigger (handle_new_user)
 */
export async function createProfileOnSignup(userId: string, email: string) {
  return upsertUserProfile({
    id: userId,
    email,
    full_name: null,
    avatar_url: null,
  })
}

/**
 * Get current authenticated user's profile (server-side)
 * Must be called from server-side (API route) with authenticated user
 */
export async function getCurrentUserProfile() {
  try {
    const supabase = await createServerSupabaseClient()
    
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error('Error getting user for profile:', userError)
      return null
    }

    return getUserProfile(user.id)
  } catch (error) {
    console.error('Exception getting current user profile:', error)
    return null
  }
}

/**
 * Helper to get user ID from auth (server-side)
 * Must be called from server-side (API route)
 */
export async function getCurrentUserId(): Promise<string | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error || !user) {
      console.error('Error getting user ID:', error)
      return null
    }

    return user.id
  } catch (error) {
    console.error('Exception getting user ID:', error)
    return null
  }
}

