import { createServerSupabaseClient } from './auth'
import type { Database } from '@/types/supabase'

type SessionSummary = Database['public']['Tables']['session_summaries']['Row']
type SessionSummaryInsert =
  Database['public']['Tables']['session_summaries']['Insert']
type SessionSummaryUpdate =
  Database['public']['Tables']['session_summaries']['Update']

/**
 * Save session summary
 * Must be called from server-side (API route) with authenticated user
 * Uses upsert to handle duplicate session_id (one summary per session)
 */
export async function saveSummary(
  summary: SessionSummaryInsert,
): Promise<SessionSummary | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    // Ensure required fields have defaults
    const summaryData: SessionSummaryInsert = {
      session_id: summary.session_id,
      score: summary.score,
      strengths: summary.strengths || [],
      improvements: summary.improvements || [],
      summary_text: summary.summary_text,
    }
    
    console.log('Saving summary with data:', JSON.stringify(summaryData, null, 2))
    
    // First check if summary already exists
    const existingSummary = await getSessionSummary(summary.session_id)
    
    let data: SessionSummary | null = null
    let error: any = null
    
    if (existingSummary) {
      // Update existing summary
      console.log('Summary exists, updating:', existingSummary.id)
      const { data: updateData, error: updateError } = await supabase
        .from('session_summaries')
        .update(summaryData as any)
        .eq('id', existingSummary.id)
        .select()
        .single()
      
      data = updateData
      error = updateError
    } else {
      // Insert new summary
      console.log('Summary does not exist, creating new')
      const { data: insertData, error: insertError } = await supabase
        .from('session_summaries')
        .insert(summaryData as any)
        .select()
        .single()
      
      data = insertData
      error = insertError
    }

    if (error) {
      console.error('Error saving session summary:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      console.error('Error details:', error.details)
      console.error('Error hint:', error.hint)
      console.error('Summary data that failed:', JSON.stringify(summaryData, null, 2))
      return null
    }

    console.log('Summary saved successfully:', data?.id)
    return data
  } catch (error) {
    console.error('Exception saving session summary:', error)
    console.error('Exception stack:', error instanceof Error ? error.stack : 'No stack')
    return null
  }
}

/**
 * Get summary for a session
 * Must be called from server-side (API route) with authenticated user
 */
export async function getSessionSummary(
  sessionId: string,
): Promise<SessionSummary | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    // Use maybeSingle() to handle missing summaries gracefully
    const { data, error } = await supabase
      .from('session_summaries')
      .select('*')
      .eq('session_id', sessionId)
      .maybeSingle()

    if (error) {
      console.error('Error fetching session summary:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      return null
    }

    return data || null
  } catch (error) {
    console.error('Exception fetching session summary:', error)
    console.error('Exception stack:', error instanceof Error ? error.stack : 'No stack')
    return null
  }
}

/**
 * Update session summary
 * Must be called from server-side (API route) with authenticated user
 */
export async function updateSummary(
  summaryId: string,
  updates: SessionSummaryUpdate,
): Promise<SessionSummary | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('session_summaries')
      .update(updates as any)
      .eq('id', summaryId)
      .select()
      .single()

    if (error) {
      console.error('Error updating session summary:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Exception updating session summary:', error)
    return null
  }
}

/**
 * Upsert session summary (create or update)
 * Must be called from server-side (API route) with authenticated user
 */
export async function upsertSummary(
  summary: SessionSummaryInsert,
): Promise<SessionSummary | null> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('session_summaries')
      .upsert(summary as any, { onConflict: 'session_id' })
      .select()
      .single()

    if (error) {
      console.error('Error upserting session summary:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Exception upserting session summary:', error)
    return null
  }
}

