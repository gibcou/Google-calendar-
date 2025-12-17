import { useEffect, useState } from 'react'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns'
import { useCalendarStore } from '../stores/calendarStore'
import { useAuthStore } from '../stores/authStore'
import { CalendarView } from '../types/database'

interface CalendarGridProps {
  view: CalendarView
  onDateSelect?: (date: Date) => void
}

export default function CalendarGrid({ view, onDateSelect }: CalendarGridProps) {
  const { currentDate, setCurrentDate, events, currentCalendar, fetchEvents } = useCalendarStore()
  const { user } = useAuthStore()
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  useEffect(() => {
    if (user && currentCalendar) {
      fetchEvents(currentCalendar.id)
    }
  }, [user, currentCalendar, fetchEvents])

  const navigateMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setCurrentDate(subMonths(currentDate, 1))
    } else {
      setCurrentDate(addMonths(currentDate, 1))
    }
  }

  const handleDateClick = (date: Date) => {
    setSelectedDate(date)
    if (onDateSelect) {
      onDateSelect(date)
    }
  }

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(monthStart)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)

    const dateFormat = 'd'
    const rows = []
    let days = []
    let day = startDate

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const formattedDate = format(day, dateFormat)
        const cloneDay = day
        const dayEvents = events.filter(event => 
          isSameDay(new Date(event.start_time), cloneDay)
        )

        days.push(
          <div
            key={day.toString()}
            className={`min-h-24 p-2 border border-gray-200 cursor-pointer hover:bg-gray-50 ${
              !isSameMonth(day, monthStart) ? 'bg-gray-100 text-gray-400' : ''
            } ${isSameDay(day, new Date()) ? 'bg-blue-50' : ''} ${
              selectedDate && isSameDay(day, selectedDate) ? 'bg-blue-100' : ''
            }`}
            onClick={() => handleDateClick(cloneDay)}
          >
            <div className="font-medium text-sm mb-1 text-black">{formattedDate}</div>
            <div className="space-y-1">
              {dayEvents.slice(0, 2).map((event, index) => (
                <div
                  key={event.id}
                  className="text-xs p-1 rounded bg-blue-100 text-blue-800 truncate"
                  style={{ backgroundColor: `${currentCalendar?.color}20`, color: currentCalendar?.color }}
                >
                  {event.title}
                </div>
              ))}
              {dayEvents.length > 2 && (
                <div className="text-xs text-gray-500">+{dayEvents.length - 2} more</div>
              )}
            </div>
          </div>
        )
        day = addDays(day, 1)
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>
      )
      days = []
    }

    return <div>{rows}</div>
  }

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate)
    const days = []

    for (let i = 0; i < 7; i++) {
      const day = addDays(weekStart, i)
      const dayEvents = events.filter(event => 
        isSameDay(new Date(event.start_time), day)
      )

      days.push(
        <div key={day.toString()} className="flex-1 border-r border-gray-200 last:border-r-0">
          <div className="p-2 border-b border-gray-200 text-center">
            <div className="text-sm font-medium">{format(day, 'EEE')}</div>
            <div className={`text-lg ${isSameDay(day, new Date()) ? 'text-blue-600 font-bold' : ''}`}>
              {format(day, 'd')}
            </div>
          </div>
          <div className="p-2 space-y-1 min-h-96">
            {dayEvents.map((event) => (
              <div
                key={event.id}
                className="text-sm p-2 rounded bg-blue-100 text-blue-800"
                style={{ backgroundColor: `${currentCalendar?.color}20`, color: currentCalendar?.color }}
              >
                <div className="font-medium">{event.title}</div>
                <div className="text-xs">
                  {format(new Date(event.start_time), 'h:mm a')} - {format(new Date(event.end_time), 'h:mm a')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }

    return (
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="flex">{days}</div>
      </div>
    )
  }

  const renderDayView = () => {
    const dayEvents = events.filter(event => 
      isSameDay(new Date(event.start_time), currentDate)
    )

    const hours = Array.from({ length: 24 }, (_, i) => i)

    return (
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-gray-50 p-4 border-b border-gray-200">
          <div className="text-lg font-medium">{format(currentDate, 'EEEE, MMMM d, yyyy')}</div>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {hours.map((hour) => {
            const hourEvents = dayEvents.filter(event => {
              const eventHour = new Date(event.start_time).getHours()
              return eventHour === hour
            })

            return (
              <div key={hour} className="flex border-b border-gray-100">
                <div className="w-20 p-2 text-sm text-gray-500 text-right border-r border-gray-100">
                  {format(new Date().setHours(hour, 0, 0, 0), 'h:mm a')}
                </div>
                <div className="flex-1 p-2 min-h-16">
                  {hourEvents.map((event) => (
                    <div
                      key={event.id}
                      className="text-sm p-2 rounded bg-blue-100 text-blue-800 mb-1"
                      style={{ backgroundColor: `${currentCalendar?.color}20`, color: currentCalendar?.color }}
                    >
                      <div className="font-medium">{event.title}</div>
                      <div className="text-xs">
                        {format(new Date(event.start_time), 'h:mm a')} - {format(new Date(event.end_time), 'h:mm a')}
                      </div>
                      {event.location && <div className="text-xs">📍 {event.location}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const renderYearView = () => {
    const months = Array.from({ length: 12 }, (_, i) => i)

    return (
      <div className="grid grid-cols-3 gap-4">
        {months.map((month) => {
          const monthDate = new Date(currentDate.getFullYear(), month, 1)
          const monthEvents = events.filter(event => 
            new Date(event.start_time).getMonth() === month &&
            new Date(event.start_time).getFullYear() === currentDate.getFullYear()
          )

          const monthStart = startOfMonth(monthDate)
          const monthEnd = endOfMonth(monthStart)
          const startDate = startOfWeek(monthStart)
          const endDate = endOfWeek(monthEnd)
          const days: JSX.Element[] = []
          let day = startDate
          while (day <= endDate) {
            const inMonth = isSameMonth(day, monthStart)
            const isToday = isSameDay(day, new Date())
            const dayNumber = format(day, 'd')
            const dayEvents = events.filter(e => isSameDay(new Date(e.start_time), day))
            days.push(
              <div
                key={day.toString()}
                className={`p-1 h-7 text-center text-xs border border-gray-200 text-black ${inMonth ? '' : 'bg-gray-100 text-gray-400'} ${isToday ? 'bg-blue-50' : ''}`}
                title={dayEvents.map(e => e.title).join(', ')}
              >
                {dayNumber}
              </div>
            )
            day = addDays(day, 1)
          }

          return (
            <div key={month} className="border border-gray-200 rounded-lg p-2">
              <div className="text-center font-medium mb-1">{format(monthDate, 'MMMM')}</div>
              <div className="grid grid-cols-7 gap-0.5 mb-1 text-[10px] text-gray-500">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="text-center">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-0.5">
                {days}
              </div>
              <div className="mt-2 text-[11px] text-gray-600 text-center">
                {monthEvents.length} event{monthEvents.length !== 1 ? 's' : ''}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigateMonth('prev')}
            className="p-2 hover:bg-gray-100 rounded-md"
          >
            ←
          </button>
          <h2 className="text-xl font-semibold">
            {view === 'month' && format(currentDate, 'MMMM yyyy')}
            {view === 'week' && `Week of ${format(startOfWeek(currentDate), 'MMM d, yyyy')}`}
            {view === 'day' && format(currentDate, 'MMMM d, yyyy')}
            {view === 'year' && format(currentDate, 'yyyy')}
          </h2>
          <button
            onClick={() => navigateMonth('next')}
            className="p-2 hover:bg-gray-100 rounded-md"
          >
            →
          </button>
        </div>
        <button
          onClick={() => setCurrentDate(new Date())}
          className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Today
        </button>
      </div>

      {view === 'month' && (
        <div>
          <div className="grid grid-cols-7 text-center text-sm font-medium text-gray-500 border-b border-gray-200">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>
          {renderMonthView()}
        </div>
      )}

      {view === 'week' && renderWeekView()}
      {view === 'day' && renderDayView()}
      {view === 'year' && renderYearView()}

      {selectedDate && (
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              Selected: {format(selectedDate, 'MMMM d, yyyy')}
            </span>
            <button
              onClick={() => setSelectedDate(null)}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Clear selection
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
