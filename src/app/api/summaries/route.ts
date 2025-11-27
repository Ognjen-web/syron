import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/server/supabase/auth'
import { saveSummary, getSessionSummary } from '@/server/supabase/summaries'
import { getSession } from '@/server/supabase/sessions'
import type { Database } from '@/types/supabase'

type SessionSummaryInsert =
  Database['public']['Tables']['session_summaries']['Insert']

// POST /api/summaries - Save session summary
export async function POST(request: NextRequest) {
  try {
    let userId: string
    try {
      userId = await requireAuth()
    } catch (error: any) {
      return NextResponse.json(
        { error: 'User must be authenticated to save summaries' },
        { status: 401 },
      )
    }
    
    const body = await request.json()

    // Validate required fields
    if (
      !body.session_id ||
      body.score === undefined ||
      !body.strengths ||
      !body.improvements ||
      !body.summary_text
    ) {
      return NextResponse.json(
        {
          error:
            'Missing required fields: session_id, score, strengths, improvements, summary_text',
        },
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

    const summaryData: SessionSummaryInsert = {
      session_id: body.session_id,
      score: body.score,
      strengths: body.strengths,
      improvements: body.improvements,
      summary_text: body.summary_text,
    }

    const summary = await saveSummary(summaryData)

    if (!summary) {
      console.error('Summary creation returned null for session:', body.session_id)
      console.error('Summary data that failed:', JSON.stringify(summaryData, null, 2))
      
      // Check if summary was actually saved (maybe insert/update succeeded but select failed due to RLS)
      const existingSummary = await getSessionSummary(body.session_id)
      if (existingSummary) {
        console.log('Summary was saved but select failed - returning existing summary')
        return NextResponse.json({ summary: existingSummary }, { status: 200 })
      }
      
      // Return detailed error
      return NextResponse.json(
        { 
          error: 'Failed to save summary. This may be due to a database constraint violation or RLS policy restriction. Check server logs for details.',
          details: 'The summary insert/update operation returned null. Verify that the session exists and you have permission to save summaries for it.'
        },
        { status: 500 },
      )
    }

    // Return 200 (summary was created or updated)
    return NextResponse.json({ summary }, { status: 200 })
  } catch (error: any) {
    console.error('Error saving summary:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 },
    )
  }
}

// GET /api/summaries?session_id=xxx - Get summary for a session
export async function GET(request: NextRequest) {
  try {
    let userId: string
    try {
      userId = await requireAuth()
    } catch (error: any) {
      return NextResponse.json(
        { error: 'User must be authenticated to fetch summaries' },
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

    const summary = await getSessionSummary(sessionId)

    if (!summary) {
      return NextResponse.json({ error: 'Summary not found' }, { status: 404 })
    }

    return NextResponse.json({ summary })
  } catch (error: any) {
    console.error('Error fetching summary:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 },
    )
  }
}

