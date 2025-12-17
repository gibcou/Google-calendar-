import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { useCalendarStore } from '../stores/calendarStore'
import { Event, EventFormData } from '../types/database'

interface EventModalProps {
  isOpen: boolean
  onClose: () => void
  selectedDate?: Date | null
  event?: Event | null
}

export default function EventModal({ isOpen, onClose, selectedDate, event }: EventModalProps) {
  const { createEvent, updateEvent, currentCalendar } = useCalendarStore()
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    description: '',
    start_time: '',
    end_time: '',
    location: '',
    links: [],
    is_recurring: false,
    recurrence_rule: '',
    reminder_minutes: [],
    calendar_id: currentCalendar?.id || '',
  })

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        description: event.description || '',
        start_time: format(new Date(event.start_time), "yyyy-MM-dd'T'HH:mm"),
        end_time: format(new Date(event.end_time), "yyyy-MM-dd'T'HH:mm"),
        location: event.location || '',
        links: event.links || [],
        is_recurring: event.is_recurring,
        recurrence_rule: event.recurrence_rule || '',
        reminder_minutes: event.reminder_minutes,
        calendar_id: event.calendar_id,
      })
    } else if (selectedDate) {
      const startTime = new Date(selectedDate)
      startTime.setHours(9, 0, 0, 0)
      const endTime = new Date(selectedDate)
      endTime.setHours(10, 0, 0, 0)

      setFormData(prev => ({
        ...prev,
        start_time: format(startTime, "yyyy-MM-dd'T'HH:mm"),
        end_time: format(endTime, "yyyy-MM-dd'T'HH:mm"),
        calendar_id: currentCalendar?.id || '',
      }))
    }
  }, [event, selectedDate, currentCalendar])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (event) {
        await updateEvent(event.id, formData)
      } else {
        await createEvent(formData)
      }
      onClose()
    } catch (error) {
      console.error('Error saving event:', error)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            {event ? 'Edit Event' : 'Create Event'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Time *
              </label>
              <input
                type="datetime-local"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                value={formData.start_time}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Time *
              </label>
              <input
                type="datetime-local"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                value={formData.end_time}
                onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Links
            </label>
            <div className="space-y-2">
              {(formData.links || []).map((link, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://…"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={link}
                    onChange={(e) => {
                      const next = [...(formData.links || [])]
                      next[idx] = e.target.value
                      setFormData({ ...formData, links: next })
                    }}
                  />
                  <button
                    type="button"
                    className="px-3 py-2 text-sm bg-gray-100 rounded-md hover:bg-gray-200"
                    onClick={() => {
                      const next = (formData.links || []).filter((_, i) => i !== idx)
                      setFormData({ ...formData, links: next })
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                onClick={() => setFormData({ ...formData, links: [...(formData.links || []), ''] })}
              >
                Add link
              </button>
            </div>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_recurring"
              className="mr-2"
              checked={formData.is_recurring}
              onChange={(e) => setFormData({ ...formData, is_recurring: e.target.checked })}
            />
            <label htmlFor="is_recurring" className="text-sm font-medium text-gray-700">
              Recurring Event
            </label>
          </div>

          {formData.is_recurring && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Recurrence Rule
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                value={formData.recurrence_rule}
                onChange={(e) => setFormData({ ...formData, recurrence_rule: e.target.value })}
              >
                <option value="">Select recurrence</option>
                <option value="DAILY">Daily</option>
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
                <option value="YEARLY">Yearly</option>
              </select>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              {event ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
