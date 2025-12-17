import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import { User } from '../types/database'

interface AuthState {
  user: User | null
  loading: boolean
  error: string | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string) => Promise<void>
  signOut: () => Promise<void>
  checkAuth: () => Promise<void>
  signInWithProvider: (provider: 'google' | 'apple') => Promise<void>
  signInWithEmailLink: (email: string) => Promise<void>
  sendPhoneOtp: (phone: string) => Promise<void>
  verifyPhoneOtp: (phone: string, token: string) => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,

  signIn: async (email: string, password: string) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      if (data.user) {
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('id', data.user.id)
          .maybeSingle()

        if (!userData) {
          const { data: created } = await supabase
            .from('users')
            .insert([{ id: data.user.id, email, name: data.user.user_metadata?.name || '' }])
            .select()
            .single()
          set({ user: created, loading: false })
        } else {
          set({ user: userData, loading: false })
        }
      }
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  signUp: async (email: string, password: string, name: string) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) throw error

      if (data.session && data.user) {
        const { data: userData } = await supabase
          .from('users')
          .insert([{ id: data.user.id, email, name }])
          .select()
          .single()
        set({ user: userData, loading: false })
      } else {
        set({ loading: false })
      }
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  signOut: async () => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      set({ user: null, loading: false })
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  checkAuth: async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()
      set({ user: userData })
    }
  },

  signInWithProvider: async (provider: 'google' | 'apple') => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin },
      })
      if (error) throw error
      set({ loading: false })
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  signInWithEmailLink: async (email: string) => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin },
      })
      if (error) throw error
      set({ loading: false })
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  sendPhoneOtp: async (phone: string) => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone,
        options: { channel: 'sms', shouldCreateUser: true },
      })
      if (error) throw error
      set({ loading: false })
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  verifyPhoneOtp: async (phone: string, token: string) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone,
        token,
        type: 'sms',
      })
      if (error) throw error
      if (data.user) {
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('id', data.user.id)
          .maybeSingle()
        if (!userData) {
          const { data: created } = await supabase
            .from('users')
            .insert([{ id: data.user.id, email: data.user.email || '', name: '' }])
            .select()
            .single()
          set({ user: created, loading: false })
        } else {
          set({ user: userData, loading: false })
        }
      } else {
        set({ loading: false })
      }
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },
}))
