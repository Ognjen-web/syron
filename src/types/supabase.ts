/**
 * Supabase Database Types
 *
 * To generate these types automatically, run:
 * npx supabase gen types typescript --project-id <your-project-id> > src/types/supabase.ts
 *
 * Or use the Supabase CLI:
 * supabase gen types typescript --local > src/types/supabase.ts
 *
 * For now, these are placeholder types based on the schema.
 * Update them after running the type generator.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type TrainingGoal = 'book-meeting' | 'handle-objections' | 'improve-tonality' | 'discovery-call'
export type ProspectPersona = 'ceo' | 'founder' | 'head-of-marketing' | 'sales-director' | 'operations-manager' | 'it-manager'
export type Industry = 'saas' | 'ecommerce' | 'healthcare' | 'finance' | 'real-estate' | 'manufacturing' | 'consulting' | 'education'
export type ProspectTone = 'direct' | 'friendly' | 'skeptical' | 'busy' | 'analytical'
export type ObjectionType = 'price' | 'timing' | 'not-interested' | 'send-info' | 'decision-maker' | 'too-busy' | 'competitor' | 'no-budget'
export type MessageRole = 'user' | 'ai'
export type SessionStatus = 'active' | 'completed' | 'abandoned'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'profiles_id_fkey'
            columns: ['id']
            referencedRelation: 'users'
            referencedColumns: ['id']
          },
        ]
      }
      sessions: {
        Row: {
          id: string
          user_id: string
          goal: TrainingGoal
          persona: ProspectPersona
          industry: Industry
          tone: ProspectTone
          objections: ObjectionType[]
          status: SessionStatus
          started_at: string
          ended_at: string | null
          duration_seconds: number | null
          template_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          goal: TrainingGoal
          persona: ProspectPersona
          industry: Industry
          tone: ProspectTone
          objections?: ObjectionType[]
          status?: SessionStatus
          started_at?: string
          ended_at?: string | null
          duration_seconds?: number | null
          template_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          goal?: TrainingGoal
          persona?: ProspectPersona
          industry?: Industry
          tone?: ProspectTone
          objections?: ObjectionType[]
          status?: SessionStatus
          started_at?: string
          ended_at?: string | null
          duration_seconds?: number | null
          template_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'sessions_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      messages: {
        Row: {
          id: string
          session_id: string
          role: MessageRole
          text: string
          sequence_number: number
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          role: MessageRole
          text: string
          sequence_number: number
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          role?: MessageRole
          text?: string
          sequence_number?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'messages_session_id_fkey'
            columns: ['session_id']
            referencedRelation: 'sessions'
            referencedColumns: ['id']
          },
        ]
      }
      session_summaries: {
        Row: {
          id: string
          session_id: string
          score: number
          strengths: string[]
          improvements: string[]
          summary_text: string
          generated_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          session_id: string
          score: number
          strengths?: string[]
          improvements?: string[]
          summary_text: string
          generated_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          score?: number
          strengths?: string[]
          improvements?: string[]
          summary_text?: string
          generated_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      templates: {
        Row: {
          id: string
          name: string
          description: string
          icon: string | null
          config: Json
          is_system: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          description: string
          icon?: string | null
          config: Json
          is_system?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          icon?: string | null
          config?: Json
          is_system?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      user_templates: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          icon: string | null
          config: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          icon?: string | null
          config: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          icon?: string | null
          config?: Json
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      training_goal: TrainingGoal
      prospect_persona: ProspectPersona
      industry: Industry
      prospect_tone: ProspectTone
      objection_type: ObjectionType
      message_role: MessageRole
      session_status: SessionStatus
    }
  }
}

