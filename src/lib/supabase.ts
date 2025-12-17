import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://fqoalfxvatanszmvyxus.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZxb2FsZnh2YXRhbnN6bXZ5eHVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5MTUxMzMsImV4cCI6MjA4MTQ5MTEzM30.6apO2o4lAHd9eYlfYhdS8i5oU0SSuJQIrit8GWgvd60'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)