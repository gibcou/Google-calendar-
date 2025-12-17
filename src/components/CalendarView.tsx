import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CalendarGrid from './CalendarGrid'
import CreateEventButton from './CreateEventButton'
import EventModal from './EventModal'
import { useCalendarStore } from '../stores/calendarStore'
import { useAuthStore } from '../stores/authStore'
import { CalendarView as ViewType } from '../types/database'

export default function CalendarView() {
  const { currentView, setCurrentView, currentCalendar, fetchCalendars } = useCalendarStore()
  const { user, checkAuth } = useAuthStore()
  const navigate = useNavigate()
  const [isEventModalOpen, setIsEventModalOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  useEffect(() => {
    if (!user) {
      checkAuth()
    }
    if (user) {
      fetchCalendars()
    }
  }, [user, checkAuth, fetchCalendars])

  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
  }, [user, navigate])

  if (!user) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  const views: { key: ViewType; label: string }[] = [
    { key: 'month', label: 'Month' },
    { key: 'week', label: 'Week' },
    { key: 'day', label: 'Day' },
    { key: 'year', label: 'Year' },
  ]

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date)
    setIsEventModalOpen(true)
  }

  return (
    <div className="min-h-screen w-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
              {currentCalendar && (
                <div className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: currentCalendar.color }}
                  />
                  <span className="text-sm text-gray-600">{currentCalendar.name}</span>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex bg-gray-100 rounded-lg p-1">
                {views.map((view) => (
                  <button
                    key={view.key}
                    onClick={() => setCurrentView(view.key)}
                    className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                      currentView === view.key
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {view.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => navigate('/settings')}
                className="p-2 text-gray-600 hover:text-gray-900 rounded-md hover:bg-gray-100"
              >
                ⚙️
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="w-full px-4 sm:px-6 lg:px-8 py-8">
        <CalendarGrid view={currentView} />
      </main>

      <CreateEventButton />
      
      <EventModal
        isOpen={isEventModalOpen}
        onClose={() => {
          setIsEventModalOpen(false)
          setSelectedDate(null)
        }}
        selectedDate={selectedDate}
      />
    </div>
  )
}
