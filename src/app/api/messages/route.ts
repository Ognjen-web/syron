import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/server/supabase/auth'
import { addMessage, getSessionMessages } from '@/server/supabase/messages'
import { getSession } from '@/server/supabase/sessions'
import type { Database } from '@/types/supabase'

type MessageInsert = Database['public']['Tables']['messages']['Insert']

// POST /api/messages - Add a message to a session
export async function POST(request: NextRequest) {
  try {
    let userId: string
    try {
      userId = await requireAuth()
    } catch (error: any) {
      return NextResponse.json(
        { error: 'User must be authenticated to add messages' },
        { status: 401 },
      )
    }
    
    const body = await request.json()

    // Validate required fields
    if (!body.session_id || !body.role || !body.text) {
      return NextResponse.json(
        { error: 'Missing required fields: session_id, role, text' },
        { status: 400 },
      )
    }

    // Verify session ownership
    const session = await getSession(body.session_id)
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    if (session.user_id !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const messageData: Omit<MessageInsert, 'sequence_number'> = {
      session_id: body.session_id,
      role: body.role,
      text: body.text,
    }

    const message = await addMessage(messageData)

    if (!message) {
      console.error('Message creation returned null for session:', body.session_id)
      console.error('Message data that failed:', JSON.stringify(messageData, null, 2))
      console.error('Session ownership verified - user_id:', userId, 'session.user_id:', session.user_id)
      
      // Check if message was actually inserted (maybe RLS prevented select but insert succeeded)
      // This is a defensive check - if insert succeeded but select failed due to RLS
      const { getSessionMessages } = await import('@/server/supabase/messages')
      const existingMessages = await getSessionMessages(body.session_id)
      const lastMessage = existingMessages[existingMessages.length - 1]
      
      if (lastMessage && lastMessage.text === body.text && lastMessage.role === body.role) {
        // Message was inserted successfully, return it
        console.log('Message was inserted but select failed - returning existing message')
        return NextResponse.json({ message: lastMessage }, { status: 201 })
      }
      
      // Return a more descriptive error
      return NextResponse.json(
        { 
          error: 'Failed to add message to database. This may be due to a database constraint violation or RLS policy restriction. Check server logs for details.',
          details: 'The message insert operation returned null. Verify that the session exists and you have permission to add messages to it.'
        },
        { status: 500 },
      )
    }

    return NextResponse.json({ message }, { status: 201 })
  } catch (error: any) {
    console.error('Error adding message:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 },
    )
  }
}

// GET /api/messages?session_id=xxx - Get messages for a session
export async function GET(request: NextRequest) {
  try {
    let userId: string
    try {
      userId = await requireAuth()
    } catch (error: any) {
      return NextResponse.json(
        { error: 'User must be authenticated to fetch messages' },
        { status: 401 },
      )
    }
    
    const searchParams = request.nextUrl.searchParams
    const sessionId = searchParams.get('session_id')

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Missing session_id parameter' },
        { status: 400 },
      )
    }

    // Verify session ownership
    const session = await getSession(sessionId)
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    if (session.user_id !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const messages = await getSessionMessages(sessionId)

    return NextResponse.json({ messages })
  } catch (error: any) {
    console.error('Error fetching messages:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 },
    )
  }
}

