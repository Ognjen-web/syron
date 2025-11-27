import { createBrowserClient } from '@supabase/ssr'

/**
 * Create a browser-side Supabase client
 * This client handles session persistence in the browser
 */
export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables')
  }

  // Use 'any' type temporarily until Database types are properly generated
  return createBrowserClient<any>(supabaseUrl, supabaseAnonKey)
}

