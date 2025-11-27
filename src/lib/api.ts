/**
 * Client-side API helpers for Supabase operations
 * These functions call the Next.js API routes which handle authentication
 */

import { createClient } from '@/lib/supabase/client'

export interface CreateSessionRequest {
  goal: string
  persona: string
  industry: string
  tone: string
  objections: string[]
  template_id?: string | null
}

export interface CreateSessionResponse {
  session: {
    id: string
    user_id: string
    goal: string
    persona: string
    industry: string
    tone: string
    objections: string[]
    status: string
    started_at: string
    created_at: string
  }
}

export interface AddMessageRequest {
  session_id: string
  role: 'user' | 'ai'
  text: string
}

export interface AddMessageResponse {
  message: {
    id: string
    session_id: string
    role: 'user' | 'ai'
    text: string
    sequence_number: number
    created_at: string
  }
}

export interface SaveSummaryRequest {
  session_id: string
  score: number
  strengths: string[]
  improvements: string[]
  summary_text: string
}

export interface SaveSummaryResponse {
  summary: {
    id: string
    session_id: string
    score: number
    strengths: string[]
    improvements: string[]
    summary_text: string
    generated_at: string
  }
}

/**
 * Create a new training session
 */
export async function createSessionAPI(
  data: CreateSessionRequest,
): Promise<CreateSessionResponse> {
  const supabase = createClient()
  
  // Get current session to extract access token
  const { data: { session } } = await supabase.auth.getSession()
  
  // Defensive check: ensure session is an object, not a string
  if (session && typeof session !== 'object') {
    console.error('Invalid session type:', typeof session)
    throw new Error('Invalid session state. Please log in again.')
  }
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  // Add Authorization header if we have a valid session object with access_token
  if (session && typeof session === 'object' && 'access_token' in session && typeof session.access_token === 'string') {
    headers['Authorization'] = `Bearer ${session.access_token}`
  }
  
  // Include credentials to send cookies
  const response = await fetch('/api/sessions', {
    method: 'POST',
    headers,
    credentials: 'include', // Important: include cookies in request
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json()
    console.error('API Error:', error)
    throw new Error(error.error || 'Failed to create session')
  }

  return response.json()
}

/**
 * End a session
 */
export async function endSessionAPI(sessionId: string) {
  const supabase = createClient()
  
  // Get current session to extract access token
  const { data: { session } } = await supabase.auth.getSession()
  
  // Defensive check: ensure session is an object, not a string
  if (session && typeof session !== 'object') {
    console.error('Invalid session type:', typeof session)
    throw new Error('Invalid session state. Please log in again.')
  }
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  // Add Authorization header if we have a valid session object with access_token
  if (session && typeof session === 'object' && 'access_token' in session && typeof session.access_token === 'string') {
    headers['Authorization'] = `Bearer ${session.access_token}`
  }
  
  const response = await fetch(`/api/sessions/${sessionId}`, {
    method: 'DELETE',
    headers,
    credentials: 'include', // Important: include cookies in request
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Failed to end session' }))
    console.error('API Error ending session:', error)
    throw new Error(error.error || 'Failed to end session')
  }

  return response.json()
}

/**
 * Add a message to a session
 */
export async function addMessageAPI(
  data: AddMessageRequest,
): Promise<AddMessageResponse> {
  const supabase = createClient()
  
  // Get current session to extract access token
  const { data: { session } } = await supabase.auth.getSession()
  
  // Defensive check: ensure session is an object, not a string
  if (session && typeof session !== 'object') {
    console.error('Invalid session type:', typeof session)
    throw new Error('Invalid session state. Please log in again.')
  }
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  // Add Authorization header if we have a valid session object with access_token
  if (session && typeof session === 'object' && 'access_token' in session && typeof session.access_token === 'string') {
    headers['Authorization'] = `Bearer ${session.access_token}`
  }
  
  const response = await fetch('/api/messages', {
    method: 'POST',
    headers,
    credentials: 'include', // Important: include cookies in request
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    let errorData: any = {}
    const responseText = await response.text()
    
    try {
      if (responseText) {
        errorData = JSON.parse(responseText)
      }
    } catch (e) {
      // If response is not JSON, use text as error message
      errorData = { 
        error: responseText || `Failed to add message (HTTP ${response.status})`,
        status: response.status,
        statusText: response.statusText
      }
    }
    
    // Log detailed error information (stringify to avoid [object Object])
    const errorInfo = {
      status: response.status,
      statusText: response.statusText,
      error: errorData.error || 'Unknown error',
      details: errorData.details || 'No additional details',
      fullError: errorData,
      responseText: responseText.substring(0, 500) // Limit text length
    }
    
    console.error('API Error adding message:', JSON.stringify(errorInfo, null, 2))
    
    // Throw error with meaningful message
    const errorMessage = errorData.error || `Failed to add message (HTTP ${response.status}: ${response.statusText})`
    throw new Error(errorMessage)
  }

  return response.json()
}

/**
 * Get messages for a session
 */
export async function getMessagesAPI(sessionId: string) {
  const supabase = createClient()
  
  // Get current session to extract access token
  const { data: { session } } = await supabase.auth.getSession()
  
  // Defensive check: ensure session is an object, not a string
  if (session && typeof session !== 'object') {
    console.error('Invalid session type:', typeof session)
    throw new Error('Invalid session state. Please log in again.')
  }
  
  const headers: HeadersInit = {}
  
  // Add Authorization header if we have a valid session object with access_token
  if (session && typeof session === 'object' && 'access_token' in session && typeof session.access_token === 'string') {
    headers['Authorization'] = `Bearer ${session.access_token}`
  }
  
  const response = await fetch(`/api/messages?session_id=${sessionId}`, {
    headers,
    credentials: 'include', // Important: include cookies in request
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Failed to fetch messages' }))
    console.error('API Error fetching messages:', error)
    throw new Error(error.error || 'Failed to fetch messages')
  }

  return response.json()
}

/**
 * Save session summary
 */
export async function saveSummaryAPI(
  data: SaveSummaryRequest,
): Promise<SaveSummaryResponse> {
  const supabase = createClient()
  
  // Get current session to extract access token
  const { data: { session } } = await supabase.auth.getSession()
  
  // Defensive check: ensure session is an object, not a string
  if (session && typeof session !== 'object') {
    console.error('Invalid session type:', typeof session)
    throw new Error('Invalid session state. Please log in again.')
  }
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  // Add Authorization header if we have a valid session object with access_token
  if (session && typeof session === 'object' && 'access_token' in session && typeof session.access_token === 'string') {
    headers['Authorization'] = `Bearer ${session.access_token}`
  }
  
  const response = await fetch('/api/summaries', {
    method: 'POST',
    headers,
    credentials: 'include', // Important: include cookies in request
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    let errorData: any = {}
    const responseText = await response.text()
    
    try {
      if (responseText) {
        errorData = JSON.parse(responseText)
      }
    } catch (e) {
      // If response is not JSON, use text as error message
      errorData = { 
        error: responseText || `Failed to save summary (HTTP ${response.status})`,
        status: response.status,
        statusText: response.statusText
      }
    }
    
    // Log detailed error information (stringify to avoid [object Object])
    const errorInfo = {
      status: response.status,
      statusText: response.statusText,
      error: errorData.error || 'Unknown error',
      details: errorData.details || 'No additional details',
      fullError: errorData,
      responseText: responseText.substring(0, 500) // Limit text length
    }
    
    console.error('API Error saving summary:', JSON.stringify(errorInfo, null, 2))
    
    // Throw error with meaningful message
    const errorMessage = errorData.error || `Failed to save summary (HTTP ${response.status}: ${response.statusText})`
    throw new Error(errorMessage)
  }

  return response.json()
}

/**
 * Get summary for a session
 */
export async function getSummaryAPI(sessionId: string) {
  const supabase = createClient()
  
  // Get current session to extract access token
  const { data: { session } } = await supabase.auth.getSession()
  
  // Defensive check: ensure session is an object, not a string
  if (session && typeof session !== 'object') {
    console.error('Invalid session type:', typeof session)
    throw new Error('Invalid session state. Please log in again.')
  }
  
  const headers: HeadersInit = {}
  
  // Add Authorization header if we have a valid session object with access_token
  if (session && typeof session === 'object' && 'access_token' in session && typeof session.access_token === 'string') {
    headers['Authorization'] = `Bearer ${session.access_token}`
  }
  
  const response = await fetch(`/api/summaries?session_id=${sessionId}`, {
    headers,
    credentials: 'include', // Important: include cookies in request
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Failed to fetch summary' }))
    console.error('API Error fetching summary:', error)
    throw new Error(error.error || 'Failed to fetch summary')
  }

  return response.json()
}

