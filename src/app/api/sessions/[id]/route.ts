import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/server/supabase/auth'
import { endSession, updateSession } from '@/server/supabase/sessions'
import type { Database } from '@/types/supabase'

type SessionUpdate = Database['public']['Tables']['sessions']['Update']

// PATCH /api/sessions/[id] - Update session
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    let userId: string
    try {
      userId = await requireAuth()
    } catch (error: any) {
      return NextResponse.json(
        { error: 'User must be authenticated to update sessions' },
        { status: 401 },
      )
    }
    
    const { id } = await params
    const body = await request.json()

    // Verify session exists and ownership BEFORE updating
    const { getSession } = await import('@/server/supabase/sessions')
    const existingSession = await getSession(id)
    
    if (!existingSession) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 },
      )
    }

    if (existingSession.user_id !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const updates: SessionUpdate = {
      ...body,
    }

    const session = await updateSession(id, updates)

    if (!session) {
      console.error('Session update returned null for session:', id)
      return NextResponse.json(
        { error: 'Failed to update session' },
        { status: 500 },
      )
    }

    return NextResponse.json({ session })
  } catch (error: any) {
    console.error('Error updating session:', error)
    console.error('Error stack:', error.stack)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 },
    )
  }
}

// DELETE /api/sessions/[id] - End session
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    let userId: string
    try {
      userId = await requireAuth()
    } catch (error: any) {
      return NextResponse.json(
        { error: 'User must be authenticated to end sessions' },
        { status: 401 },
      )
    }
    
    const { id } = await params

    // Verify session exists and ownership BEFORE ending
    const { getSession } = await import('@/server/supabase/sessions')
    const existingSession = await getSession(id)
    
    if (!existingSession) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 },
      )
    }

    if (existingSession.user_id !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const session = await endSession(id)

    if (!session) {
      console.error('Session end returned null for session:', id)
      return NextResponse.json(
        { error: 'Failed to end session' },
        { status: 500 },
      )
    }

    return NextResponse.json({ session })
  } catch (error: any) {
    console.error('Error ending session:', error)
    console.error('Error stack:', error.stack)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 },
    )
  }
}

