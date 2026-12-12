import { createClient } from '@supabase/supabase-js'

// Vite copies VITE_* values from the .env file into import.meta.env
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// One shared client for the whole app. It also stores the login session in the browser.
const supabase = url && key ? createClient(url, key) : null

export function getClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }
  return supabase
}
