import { createServerSupabaseClient } from './auth'
import type { Database } from '@/types/supabase'

type Template = Database['public']['Tables']['templates']['Row']
type UserTemplate = Database['public']['Tables']['user_templates']['Row']
type UserTemplateInsert =
  Database['public']['Tables']['user_templates']['Insert']

/**
 * Get all system templates
 * Must be called from server-side (API route)
 */
export async function getSystemTemplates(): Promise<Template[]> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .eq('is_system', true)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error fetching system templates:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Exception fetching system templates:', error)
    return []
  }
}

/**
 * Get template by ID
 * Must be called from server-side (API route)
 */
export async function getTemplate(templateId: string): Promise<Template | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .eq('id', templateId)
      .maybeSingle()

    if (error) {
      console.error('Error fetching template:', error)
      return null
    }

    return data || null
  } catch (error) {
    console.error('Exception fetching template:', error)
    return null
  }
}

/**
 * Get user's custom templates
 * Must be called from server-side (API route) with authenticated user
 */
export async function getUserTemplates(
  userId: string,
): Promise<UserTemplate[]> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('user_templates')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching user templates:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Exception fetching user templates:', error)
    return []
  }
}

/**
 * Create a user template
 * Must be called from server-side (API route) with authenticated user
 */
export async function createUserTemplate(
  template: UserTemplateInsert,
): Promise<UserTemplate | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('user_templates')
      .insert(template as any)
      .select()
      .single()

    if (error) {
      console.error('Error creating user template:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      console.error('Error details:', error.details)
      console.error('Error hint:', error.hint)
      console.error('Template data that failed:', JSON.stringify(template, null, 2))
      return null
    }

    return data
  } catch (error) {
    console.error('Exception creating user template:', error)
    console.error('Exception stack:', error instanceof Error ? error.stack : 'No stack')
    return null
  }
}

/**
 * Update user template
 * Must be called from server-side (API route) with authenticated user
 */
export async function updateUserTemplate(
  templateId: string,
  updates: Partial<UserTemplateInsert>,
): Promise<UserTemplate | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('user_templates')
      .update(updates as any)
      .eq('id', templateId)
      .select()
      .single()

    if (error) {
      console.error('Error updating user template:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      console.error('Error details:', error.details)
      console.error('Error hint:', error.hint)
      console.error('Template ID:', templateId)
      console.error('Updates that failed:', JSON.stringify(updates, null, 2))
      return null
    }

    return data
  } catch (error) {
    console.error('Exception updating user template:', error)
    console.error('Exception stack:', error instanceof Error ? error.stack : 'No stack')
    return null
  }
}

/**
 * Delete user template
 * Must be called from server-side (API route) with authenticated user
 */
export async function deleteUserTemplate(
  templateId: string,
): Promise<boolean> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { error } = await supabase
      .from('user_templates')
      .delete()
      .eq('id', templateId)

    if (error) {
      console.error('Error deleting user template:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Exception deleting user template:', error)
    return false
  }
}

