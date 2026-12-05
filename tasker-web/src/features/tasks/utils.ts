import { isActionable } from '../../../shared/planner'
import { addDays, formatDateKey, formatShortDate, isBeforeToday, todayKey } from '../../lib/dates'
import type { DayPeriod, Task } from './types'

const priorityWeight = {
  urgent: 0,
  high: 1,
  normal: 2,
  low: 3,
}

export function sortTasks(tasks: Task[]) {
  return [...tasks].sort((a, b) => {
    const timeA = a.start_time ?? '99:99'
    const timeB = b.start_time ?? '99:99'

    if (timeA !== timeB) return timeA.localeCompare(timeB)
    if (a.priority !== b.priority) return priorityWeight[a.priority] - priorityWeight[b.priority]
    return b.id - a.id
  })
}

export function getTaskDurationMinutes(task: Pick<Task, 'start_time' | 'end_time' | 'duration_minutes'>) {
  if (task.start_time && task.end_time) {
    const [startHour, startMinute] = task.start_time.split(':').map(Number)
    const [endHour, endMinute] = task.end_time.split(':').map(Number)
    const minutes = endHour * 60 + endMinute - (startHour * 60 + startMinute)

    return minutes > 0 ? minutes : task.duration_minutes
  }

  return task.duration_minutes
}

export function formatDuration(minutes: number | null) {
  if (!minutes) {
    return null
  }

  if (minutes < 60) {
    return `${minutes} 分钟`
  }

  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60

  return remaining > 0 ? `${hours} 小时 ${remaining} 分钟` : `${hours} 小时`
}

export function addMinutesToTime(startTime: string, minutes: number) {
  const [hour, minute] = startTime.split(':').map(Number)
  const total = hour * 60 + minute + minutes
  const nextHour = Math.floor(total / 60) % 24
  const nextMinute = total % 60

  return `${String(nextHour).padStart(2, '0')}:${String(nextMinute).padStart(2, '0')}`
}

export function getTimelineTasks(tasks: Task[]) {
  return sortTasks(
    tasks.filter(
      (task) => task.start_time && (task.type === 'time_block' || task.end_time || task.duration_minutes),
    ),
  )
}

export function groupPlannerTasks(tasks: Task[]) {
  const today = todayKey()
  const tomorrow = addDays(today, 1)
  const upcomingDays = [addDays(today, 2), addDays(today, 3)]
  const restOfWeekStart = addDays(today, 4)
  const nextWeekStart = addDays(today, 7)
  const groups = [
    {
      key: today,
      title: `今日 - ${formatDateKey(today)}`,
      items: sortTasks(tasks.filter((task) => task.date === today)),
    },
    {
      key: tomorrow,
      title: `明天 - ${formatDateKey(tomorrow)}`,
      items: sortTasks(tasks.filter((task) => task.date === tomorrow)),
    },
    {
      key: upcomingDays[0],
      title: '接下来几天',
      days: upcomingDays.map((day) => ({
        key: day,
        title: formatShortDate(day),
        items: sortTasks(tasks.filter((task) => task.date === day)),
      })),
      items: sortTasks(tasks.filter((task) => task.date && upcomingDays.includes(task.date))),
    },
    {
      key: restOfWeekStart,
      title: '本周',
      items: sortTasks(
        tasks.filter((task) => task.date && task.date >= restOfWeekStart && task.date < nextWeekStart),
      ),
    },
  ]

  return groups
}

const weekdayLabels: Record<string, string> = {
  '1': '周一',
  '2': '周二',
  '3': '周三',
  '4': '周四',
  '5': '周五',
  '6': '周六',
  '0': '周日',
}

export function getTaskWeekday(dateKey: string | null) {
  if (!dateKey) return null
  return String(new Date(`${dateKey}T00:00:00`).getDay())
}

export function normalizeRecurrenceDays(days: string | null, dateKey: string | null) {
  if (days) return days
  return getTaskWeekday(dateKey)
}

export function formatRecurrenceLabel(
  task: Pick<Task, 'recurrence_type' | 'recurrence_interval' | 'recurrence_days' | 'recurrence_until' | 'date'>,
) {
  if (!task.recurrence_type) return null

  const interval = task.recurrence_interval && task.recurrence_interval > 0 ? task.recurrence_interval : 1
  let label: string

  if (task.recurrence_type === 'daily') {
    label = interval === 1 ? '每天' : `每 ${interval} 天`
  } else if (task.recurrence_type === 'weekly') {
    const days = normalizeRecurrenceDays(task.recurrence_days, task.date)
      ?.split(',')
      .map((day) => weekdayLabels[day])
      .filter(Boolean)
      .join('、')
    label = `${interval === 1 ? '每周' : `每 ${interval} 周`}${days ? `（${days}）` : ''}`
  } else {
    label = interval === 1 ? '每月' : `每 ${interval} 个月`
  }

  return task.recurrence_until ? `${label}，截止日期：${task.recurrence_until}` : label
}

export const periodLabels: Record<DayPeriod, string> = {
  morning: '上午',
  afternoon: '下午',
  night: '晚上',
}

export const dayPeriods = Object.keys(periodLabels) as DayPeriod[]

export function inferDayPeriodFromTime(startTime: string | null): DayPeriod | null {
  if (!startTime) {
    return null
  }

  const [hour] = startTime.split(':').map(Number)

  if (hour >= 6 && hour < 12) {
    return 'morning'
  }

  if (hour >= 12 && hour < 21) {
    return 'afternoon'
  }

  return 'night'
}

export function getEffectiveDayPeriod(task: Task) {
  return task.day_period ?? inferDayPeriodFromTime(task.start_time)
}

export function getPlanCandidates(tasks: Task[], dateKey = todayKey()) {
  return {
    overdue: sortTasks(tasks.filter((task) => isBeforeToday(task.date) && isActionable(task, dateKey))),
    unscheduled: sortTasks(tasks.filter((task) => task.date === null && isActionable(task, dateKey))),
    todayUnplanned: sortTasks(
      tasks.filter(
        (task) => task.date === dateKey && getEffectiveDayPeriod(task) === null && isActionable(task, dateKey),
      ),
    ),
  }
}

export function getTasksByPeriod(tasks: Task[], dateKey = todayKey()) {
  return dayPeriods.reduce(
    (groups, period) => ({
      ...groups,
      [period]: sortTasks(tasks.filter((task) => task.date === dateKey && getEffectiveDayPeriod(task) === period)),
    }),
    {} as Record<DayPeriod, Task[]>,
  )
}

export function nextTimedTask(tasks: Task[], now = new Date()) {
  const clock = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0')
  return sortTasks(tasks).find(
    (task) => isActionable(task, todayKey()) && task.start_time && task.start_time >= clock,
  )
}
