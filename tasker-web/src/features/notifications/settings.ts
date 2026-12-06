const settingsKey = 'tasker.notification-settings.v1'
const sentDayKey = 'tasker.notification-sent-day.v1'

export type NotificationSettings = {
  dailyEnabled: boolean
  browserEnabled: boolean
  feishuEnabled: boolean
  feishuWebhook: string
}

export const defaultNotificationSettings: NotificationSettings = {
  dailyEnabled: false,
  browserEnabled: false,
  feishuEnabled: false,
  feishuWebhook: '',
}

export function loadNotificationSettings(): NotificationSettings {
  try {
    const value = JSON.parse(localStorage.getItem(settingsKey) || 'null') as Partial<NotificationSettings> | null
    return { ...defaultNotificationSettings, ...value }
  } catch {
    return defaultNotificationSettings
  }
}

export function saveNotificationSettings(value: NotificationSettings) {
  localStorage.setItem(settingsKey, JSON.stringify(value))
}

export function hasSentToday(day: string) {
  return localStorage.getItem(sentDayKey) === day
}

export function markSentToday(day: string) {
  localStorage.setItem(sentDayKey, day)
}

export async function sendFeishuMessage(webhook: string, titles: string[]) {
  const lines = titles.length ? titles.map((title, index) => `${index + 1}. ${title}`).join('\n') : '今天没有待办任务，安排得不错。'
  await fetch(webhook, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({ msg_type: 'text', content: { text: `Tasker 今日任务\n${lines}` } }),
  })
}
