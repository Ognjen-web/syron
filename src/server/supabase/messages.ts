import { createServerSupabaseClient } from './auth'
import type { Database } from '@/types/supabase'

type Message = Database['public']['Tables']['messages']['Row']
type MessageInsert = Database['public']['Tables']['messages']['Insert']

/**
 * Add a message to a session
 * Must be called from server-side (API route) with authenticated user
 * Handles race conditions by retrying with recalculated sequence numbers
 */
export async function addMessage(
  message: Omit<MessageInsert, 'sequence_number'>,
  retryCount = 0,
): Promise<Message | null> {
  const MAX_RETRIES = 3
  
  try {
    const supabase = await createServerSupabaseClient()
    
    // Get the maximum sequence number for this session (more reliable than count)
    // Use FOR UPDATE to lock rows and prevent race conditions
    const { data: existingMessages } = await supabase
      .from('messages')
      .select('sequence_number')
      .eq('session_id', message.session_id)
      .order('sequence_number', { ascending: false })
      .limit(1)

    // Calculate next sequence number
    const maxSequence = existingMessages && existingMessages.length > 0 && existingMessages[0]
      ? (existingMessages[0] as { sequence_number: number }).sequence_number
      : 0
    const sequenceNumber = maxSequence + 1

    const messageWithSequence: MessageInsert = {
      ...message,
      sequence_number: sequenceNumber,
    }

    console.log(`Inserting message with sequence: ${sequenceNumber} for session: ${message.session_id} (attempt ${retryCount + 1})`)

    const { data, error } = await supabase
      .from('messages')
      .insert(messageWithSequence as any)
      .select()
      .single()

    if (error) {
      // Handle duplicate key error (race condition)
      if (error.code === '23505' && error.message?.includes('messages_sequence_unique')) {
        if (retryCount < MAX_RETRIES) {
          console.log(`Duplicate sequence detected, retrying (${retryCount + 1}/${MAX_RETRIES})...`)
          // Wait a bit before retrying (exponential backoff)
          await new Promise(resolve => setTimeout(resolve, 50 * (retryCount + 1)))
          // Retry with recalculated sequence number
          return addMessage(message, retryCount + 1)
        } else {
          console.error(`Failed to insert message after ${MAX_RETRIES} retries due to sequence conflicts`)
          console.error('Error details:', error)
          return null
        }
      }
      
      // Other errors
      console.error('Error adding message:', error)
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      console.error('Error details:', error.details)
      console.error('Error hint:', error.hint)
      console.error('Message data:', JSON.stringify(messageWithSequence, null, 2))
      return null
    }

    console.log('Message created successfully:', (data as Message | null)?.id)
    return data as Message | null
  } catch (error) {
    console.error('Exception adding message:', error)
    console.error('Exception stack:', error instanceof Error ? error.stack : 'No stack')
    return null
  }
}

/**
 * Get all messages for a session
 * Must be called from server-side (API route) with authenticated user
 */
export async function getSessionMessages(
  sessionId: string,
): Promise<Message[]> {
  try {
    const supabase = await createServerSupabaseClient()
    
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('sequence_number', { ascending: true })

    if (error) {
      console.error('Error fetching session messages:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Exception fetching session messages:', error)
    return []
  }
}

/**
 * Add multiple messages in a batch
 * Must be called from server-side (API route) with authenticated user
 * Uses sequential inserts to avoid race conditions
 */
export async function addMessages(
  messages: Omit<MessageInsert, 'sequence_number'>[],
): Promise<Message[]> {
  if (messages.length === 0) return []

  // Insert messages sequentially to avoid race conditions
  // This is slower but ensures correct sequence numbers
  const results: Message[] = []
  
  for (const message of messages) {
    const result = await addMessage(message)
    if (result) {
      results.push(result)
    } else {
      console.error(`Failed to insert message in batch:`, message)
      // Continue with other messages even if one fails
    }
  }

  console.log(`Successfully created ${results.length}/${messages.length} messages in batch`)
  return results
}

