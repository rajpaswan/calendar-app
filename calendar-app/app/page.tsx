'use client'

import { useState, useEffect } from 'react'

export default function Home() {
  // Use IST (Indian Standard Time)
  const getIndianDate = () => {
    const formatter = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
    const parts = formatter.formatToParts(new Date())
    const year = parts.find(p => p.type === 'year')?.value
    const month = parts.find(p => p.type === 'month')?.value
    const day = parts.find(p => p.type === 'day')?.value
    return { year: parseInt(year!), month: parseInt(month!) - 1, day: parseInt(day!) }
  }

  const indianNow = getIndianDate()
  const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 12))
  const [publicHolidays, setPublicHolidays] = useState<{ [key: string]: string }>({})
  const [workHolidays, setWorkHolidays] = useState<{ [key: string]: string }>({})
  const [loading, setLoading] = useState(true)

  // Fetch holidays from API and work holidays from JSON
  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        const year = currentDate.getFullYear()
        const response = await fetch(`/api/holidays?year=${year}`)
        if (response.ok) {
          const data = await response.json()
          setPublicHolidays(data)
        }
      } catch (error) {
        console.error('Error fetching holidays:', error)
      } finally {
        setLoading(false)
      }
    }

    const fetchWorkHolidays = async () => {
      try {
        const response = await fetch('/work-holidays.json')
        if (response.ok) {
          const data = await response.json()
          setWorkHolidays(data)
        }
      } catch (error) {
        console.error('Error fetching work holidays:', error)
      }
    }

    fetchHolidays()
    fetchWorkHolidays()
  }, [currentDate])

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const isPublicHoliday = (day: number | null, monthDate: Date): string | null => {
    if (day === null) return null
    const dateStr = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return publicHolidays[dateStr] || null
  }

  const isWorkHoliday = (day: number | null, monthDate: Date): string | null => {
    if (day === null) return null
    const dateStr = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return workHolidays[dateStr] || null
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const getCalendarDays = (date: Date) => {
    const daysInMonth = getDaysInMonth(date)
    const firstDay = getFirstDayOfMonth(date)
    const days = []

    for (let i = 0; i < firstDay; i++) {
      days.push(null)
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i)
    }

    return days
  }

  const renderCalendarMonth = (monthDate: Date) => {
    const days = getCalendarDays(monthDate)
    return (
      <div className="flex-1 py-6 px-4">
        <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
          {monthNames[monthDate.getMonth()]} {monthDate.getFullYear()}
        </h3>

        {/* Day names */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayNames.map((day) => (
            <div key={day} className="text-center text-xs font-semibold text-gray-600 py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="space-y-1">
          {Array.from({ length: Math.ceil(days.length / 7) }).map((_, weekIndex) => {
            const weekDays = days.slice(weekIndex * 7, (weekIndex + 1) * 7)
            const workHolidayCount = weekDays.filter(day => {
              if (day === null) return false
              return isWorkHoliday(day, monthDate) !== null
            }).length
            const hasWorkHoliday = workHolidayCount > 0

            return (
              <div key={weekIndex} className={`grid grid-cols-7 gap-1 p-1 ${
                workHolidayCount === 1 
                  ? 'border-2 border-dashed border-red-500' 
                  : workHolidayCount > 1 
                  ? 'border-2 border-solid border-red-500' 
                  : 'border-2 border-transparent'
              }`}>
                {weekDays.map((day, dayIndex) => {
                  const holiday = isPublicHoliday(day, monthDate)
                  const workHoliday = isWorkHoliday(day, monthDate)
                  const isToday = day === indianNow.day && 
                                monthDate.getMonth() === indianNow.month && 
                                monthDate.getFullYear() === indianNow.year
                  return (
                    <div key={dayIndex} className="relative">
                      <div
                        className={`
                          aspect-square flex flex-col items-center justify-center rounded text-xs font-semibold overflow-hidden border border-black
                          ${
                            day === null
                              ? 'bg-gray-50'
                              : isToday
                              ? 'bg-sky-200 text-gray-800'
                              : workHoliday
                              ? 'bg-red-100 text-gray-800'
                              : holiday
                              ? 'bg-green-100 text-gray-800'
                              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                          }
                          transition cursor-pointer p-1
                        `}
                        title={holiday || workHoliday || ''}
                      >
                        <div>{day}</div>
                        {holiday && (
                          <div className="text-[0.6rem] text-green-800 font-bold leading-tight break-words text-center w-full overflow-hidden">
                            {holiday}
                          </div>
                        )}
                        {workHoliday && (
                          <div className="text-[0.6rem] text-red-800 font-bold leading-tight break-words text-center w-full overflow-hidden">
                            {workHoliday}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const prevMonthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
  const nextMonthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)

  // Format current date in IST
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
  const istDateString = formatter.format(new Date())

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="w-full mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header with Navigation */}
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={previousMonth}
              className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg transition"
            >
              ← Previous
            </button>

            <h2 className="text-2xl font-bold text-gray-800">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>

            <button
              onClick={nextMonth}
              className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg transition"
            >
              Next →
            </button>
          </div>

          {/* 3 Month Calendar View */}
          <div className="flex gap-6">
            {renderCalendarMonth(prevMonthDate)}
            {renderCalendarMonth(currentDate)}
            {renderCalendarMonth(nextMonthDate)}
          </div>

          {/* Footer */}
          <div className="mt-8 text-center text-gray-500 text-sm">
            <p>Today (IST): {istDateString}</p>
            <p className="text-xs mt-2 text-indigo-600 font-semibold">🇮🇳 India Standard Time</p>
          </div>
        </div>
      </div>
    </div>
  )
}
