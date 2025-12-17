import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import { Calendar, Event, CalendarView } from '../types/database'

interface CalendarState {
  calendars: Calendar[]
  events: Event[]
  currentCalendar: Calendar | null
  currentView: CalendarView
  currentDate: Date
  loading: boolean
  error: string | null
  fetchCalendars: () => Promise<void>
  fetchEvents: (calendarId: string) => Promise<void>
  createCalendar: (name: string, color?: string) => Promise<void>
  createEvent: (eventData: Omit<Event, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>
  updateEvent: (id: string, eventData: Partial<Event>) => Promise<void>
  deleteEvent: (id: string) => Promise<void>
  setCurrentCalendar: (calendar: Calendar) => void
  setCurrentView: (view: CalendarView) => void
  setCurrentDate: (date: Date) => void
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  calendars: [],
  events: [],
  currentCalendar: null,
  currentView: 'month',
  currentDate: new Date(),
  loading: false,
  error: null,

  fetchCalendars: async () => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('calendars')
        .select('*')
        .order('created_at', { ascending: true })

      if (error) throw error
      set({ calendars: data || [], loading: false })
      
      // Set default calendar if none selected
      const { currentCalendar } = get()
      if (!currentCalendar && data && data.length > 0) {
        const defaultCalendar = data.find(cal => cal.is_default) || data[0]
        set({ currentCalendar: defaultCalendar })
      }
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
    }
  },

  fetchEvents: async (calendarId: string) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('calendar_id', calendarId)
        .order('start_time', { ascending: true })

      if (error) throw error
      set({ events: data || [], loading: false })
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
    }
  },

  createCalendar: async (name: string, color = '#4285F4') => {
    set({ loading: true, error: null })
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      const { data, error } = await supabase
        .from('calendars')
        .insert([{ name, color, user_id: user.id }])
        .select()
        .single()

      if (error) throw error
      
      set(state => ({
        calendars: [...state.calendars, data],
        currentCalendar: data,
        loading: false
      }))
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  createEvent: async (eventData) => {
    set({ loading: true, error: null })
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      const { data, error } = await supabase
        .from('events')
        .insert([{ ...eventData, user_id: user.id }])
        .select()
        .single()

      if (error) throw error
      
      set(state => ({
        events: [...state.events, data],
        loading: false
      }))
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  updateEvent: async (id: string, eventData) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('events')
        .update(eventData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      
      set(state => ({
        events: state.events.map(event => 
          event.id === id ? data : event
        ),
        loading: false
      }))
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  deleteEvent: async (id: string) => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', id)

      if (error) throw error
      
      set(state => ({
        events: state.events.filter(event => event.id !== id),
        loading: false
      }))
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  setCurrentCalendar: (calendar: Calendar) => {
    set({ currentCalendar: calendar })
  },

  setCurrentView: (view: CalendarView) => {
    set({ currentView: view })
  },

  setCurrentDate: (date: Date) => {
    set({ currentDate: date })
  },
}))