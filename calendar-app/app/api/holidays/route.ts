import { NextResponse } from 'next/server'
import Holidays from 'date-holidays'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString())

    // Using date-holidays library for India holidays
    const hd = new Holidays('IN')
    
    // Fetch holidays for past and current/future years
    const holidaysMap: { [key: string]: string } = {}
    
    // Get holidays for previous year, current year, and next year
    for (let y = year - 1; y <= year + 1; y++) {
      const holidays = hd.getHolidays(y)
      holidays.forEach((holiday) => {
        const date = holiday.date
        const dateStr = `${date.substring(0, 10)}`
        holidaysMap[dateStr] = holiday.name
      })
    }

    return NextResponse.json(holidaysMap)
  } catch (error) {
    console.error('Error fetching holidays:', error)
    return NextResponse.json({ error: 'Failed to fetch holidays' }, { status: 500 })
  }
}

