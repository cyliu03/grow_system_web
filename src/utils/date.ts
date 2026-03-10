/**
 * 日期处理工具函数
 */
import dayjs from 'dayjs'

export function formatDate(date: Date | string, format = 'YYYY-MM-DD'): string {
    return dayjs(date).format(format)
}

export function getToday(): string {
    return dayjs().format('YYYY-MM-DD')
}

export function getThisWeek(): { start: string; end: string } {
    return {
        start: dayjs().startOf('week').format('YYYY-MM-DD'),
        end: dayjs().endOf('week').format('YYYY-MM-DD')
    }
}

export function getThisMonth(): { start: string; end: string } {
    return {
        start: dayjs().startOf('month').format('YYYY-MM-DD'),
        end: dayjs().endOf('month').format('YYYY-MM-DD')
    }
}

export function getDateRange(startDate: string, endDate: string): string[] {
    const dates: string[] = []
    let current = dayjs(startDate)
    while (current.isBefore(dayjs(endDate)) || current.isSame(dayjs(endDate))) {
        dates.push(current.format('YYYY-MM-DD'))
        current = current.add(1, 'day')
    }
    return dates
}

export function getMonthCalendar(year: number, month: number): Array<{
    date: string; day: number; isCurrentMonth: boolean; isToday: boolean
}> {
    const calendar = []
    const firstDay = dayjs(`${year}-${month}-01`)
    const lastDay = firstDay.endOf('month')
    const today = getToday()

    const startWeekday = firstDay.day()
    for (let i = 0; i < startWeekday; i++) {
        const prevDate = firstDay.subtract(startWeekday - i, 'day')
        calendar.push({
            date: prevDate.format('YYYY-MM-DD'),
            day: prevDate.date(),
            isCurrentMonth: false,
            isToday: prevDate.format('YYYY-MM-DD') === today
        })
    }

    for (let d = 1; d <= lastDay.date(); d++) {
        const date = dayjs(`${year}-${month}-${d}`)
        calendar.push({
            date: date.format('YYYY-MM-DD'),
            day: d,
            isCurrentMonth: true,
            isToday: date.format('YYYY-MM-DD') === today
        })
    }

    const endWeekday = lastDay.day()
    const remainingDays = 6 - endWeekday
    for (let i = 1; i <= remainingDays; i++) {
        const nextDate = lastDay.add(i, 'day')
        calendar.push({
            date: nextDate.format('YYYY-MM-DD'),
            day: nextDate.date(),
            isCurrentMonth: false,
            isToday: nextDate.format('YYYY-MM-DD') === today
        })
    }

    return calendar
}

export function getRelativeTime(date: string): string {
    const now = dayjs()
    const target = dayjs(date)
    const diffMinutes = now.diff(target, 'minute')

    if (diffMinutes < 1) return '刚刚'
    if (diffMinutes < 60) return `${diffMinutes}分钟前`

    const diffHours = now.diff(target, 'hour')
    if (diffHours < 24) return `${diffHours}小时前`

    const diffDays = now.diff(target, 'day')
    if (diffDays === 0) return '今天'
    if (diffDays === 1) return '昨天'
    if (diffDays === 2) return '前天'
    if (diffDays <= 7) return `${diffDays}天前`
    if (diffDays <= 30) return `${Math.floor(diffDays / 7)}周前`
    if (diffDays <= 365) return `${Math.floor(diffDays / 30)}个月前`
    return `${Math.floor(diffDays / 365)}年前`
}

export function calculateContinuousDays(checkinDates: string[]): number {
    if (!checkinDates || checkinDates.length === 0) return 0

    const sortedDates = [...checkinDates].sort((a, b) => dayjs(b).unix() - dayjs(a).unix())
    let continuousDays = 0
    const currentDate = dayjs()

    for (let i = 0; i < sortedDates.length; i++) {
        const checkinDate = dayjs(sortedDates[i])
        const diffDays = currentDate.diff(checkinDate, 'day')
        if (diffDays === i) {
            continuousDays++
        } else {
            break
        }
    }

    return continuousDays
}
