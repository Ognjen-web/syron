import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/server/supabase/auth'
import { createSession } from '@/server/supabase/sessions'
import type { Database } from '@/types/supabase'

type SessionInsert = Database['public']['Tables']['sessions']['Insert']

// POST /api/sessions - Create a new session
export async function POST(request: NextRequest) {
  try {
    // Check authentication first
    let userId: string
    try {
      userId = await requireAuth()
      console.log('User authenticated:', userId)
    } catch (error: any) {
      console.error('Authentication failed:', error)
      return NextResponse.json(
        { error: 'User must be authenticated to create a session' },
        { status: 401 },
      )
    }
    
    // Verify user has a profile (required for foreign key constraint)
    // If profile doesn't exist, create it automatically
    const { getUserProfile, upsertUserProfile } = await import('@/server/supabase/profiles')
    const { createServerSupabase } = await import('@/lib/supabase/server')
    
    let profile = await getUserProfile(userId)
    
    if (!profile) {
      console.log('Profile not found, creating profile for user:', userId)
      
      // Get user email from auth
      const serverSupabase = await createServerSupabase()
      const { data: { user }, error: userError } = await serverSupabase.auth.getUser()
      
      if (userError || !user) {
        console.error('Error getting user info for profile creation:', userError)
        return NextResponse.json(
          { error: 'Failed to retrieve user information' },
          { status: 500 },
        )
      }
      
      // Create profile automatically
      profile = await upsertUserProfile({
        id: userId,
        email: user.email || null,
        full_name: null,
        avatar_url: null,
      })
      
      if (!profile) {
        console.error('Failed to create profile for user:', userId)
        return NextResponse.json(
          { error: 'Failed to create user profile' },
          { status: 500 },
        )
      }
      
      console.log('Profile created successfully:', profile.id)
    }
    
    console.log('User profile verified:', profile.id)
    
    const body = await request.json()
    console.log('Request body:', body)

    // Validate required fields
    if (!body.goal || !body.persona || !body.industry || !body.tone) {
      console.error('Missing required fields:', { goal: body.goal, persona: body.persona, industry: body.industry, tone: body.tone })
      return NextResponse.json(
        { error: 'Missing required fields: goal, persona, industry, tone' },
        { status: 400 },
      )
    }

    // Validate enum values match database schema
    const validGoals = ['book-meeting', 'handle-objections', 'improve-tonality', 'discovery-call']
    const validPersonas = ['ceo', 'founder', 'head-of-marketing', 'sales-director', 'operations-manager', 'it-manager']
    const validIndustries = ['saas', 'ecommerce', 'healthcare', 'finance', 'real-estate', 'manufacturing', 'consulting', 'education']
    const validTones = ['direct', 'friendly', 'skeptical', 'busy', 'analytical']
    
    if (!validGoals.includes(body.goal)) {
      console.error('Invalid goal value:', body.goal)
      return NextResponse.json(
        { error: `Invalid goal. Must be one of: ${validGoals.join(', ')}` },
        { status: 400 },
      )
    }
    
    if (!validPersonas.includes(body.persona)) {
      console.error('Invalid persona value:', body.persona)
      return NextResponse.json(
        { error: `Invalid persona. Must be one of: ${validPersonas.join(', ')}` },
        { status: 400 },
      )
    }
    
    if (!validIndustries.includes(body.industry)) {
      console.error('Invalid industry value:', body.industry)
      return NextResponse.json(
        { error: `Invalid industry. Must be one of: ${validIndustries.join(', ')}` },
        { status: 400 },
      )
    }
    
    if (!validTones.includes(body.tone)) {
      console.error('Invalid tone value:', body.tone)
      return NextResponse.json(
        { error: `Invalid tone. Must be one of: ${validTones.join(', ')}` },
        { status: 400 },
      )
    }

    const sessionData: SessionInsert = {
      user_id: userId,
      goal: body.goal as any,
      persona: body.persona as any,
      industry: body.industry as any,
      tone: body.tone as any,
      objections: (body.objections || []) as any,
      template_id: body.template_id || null,
      status: 'active' as any,
    }

    console.log('Creating session with data:', JSON.stringify(sessionData, null, 2))
    const session = await createSession(sessionData)

    if (!session) {
      console.error('Session creation returned null')
      return NextResponse.json(
        { error: 'Failed to create session' },
        { status: 500 },
      )
    }

    console.log('Session created successfully:', session.id)
    return NextResponse.json({ session }, { status: 201 })
  } catch (error: any) {
    console.error('Error creating session:', error)
    console.error('Error stack:', error.stack)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 },
    )
  }
}


