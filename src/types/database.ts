export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Calendar {
  id: string;
  user_id: string;
  name: string;
  color: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  calendar_id: string;
  user_id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  location?: string;
  links?: string[];
  is_recurring: boolean;
  recurrence_rule?: string;
  reminder_minutes: number[];
  created_at: string;
  updated_at: string;
}

export interface CalendarShare {
  id: string;
  calendar_id: string;
  user_id: string;
  permission_level: 'view' | 'edit';
  created_at: string;
}

export type CalendarView = 'month' | 'week' | 'day' | 'year';

export interface EventFormData {
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  location?: string;
  links?: string[];
  is_recurring: boolean;
  recurrence_rule?: string;
  reminder_minutes: number[];
  calendar_id: string;
}
