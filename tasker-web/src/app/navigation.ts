export type ViewId =
  | 'dashboard'
  | 'today'
  | 'planner'
  | 'plan'
  | 'focus'
  | 'calendar'
  | 'upcoming'
  | 'overdue'
  | 'inbox'
  | 'unscheduled'
  | 'obsidian'
  | 'sections'
  | 'shortcuts'
  | 'notifications'

export type NavigationItem = {
  id: ViewId
  label: string
  icon: string
}

export type NavigationGroup = {
  id: string
  label: string
  items: NavigationItem[]
}

export const navigationGroups: NavigationGroup[] = [
  {
    id: 'daily',
    label: '每日',
    items: [
      { id: 'dashboard', label: '总览', icon: '⌂' },
      { id: 'today', label: '今日', icon: '◉' },
      { id: 'plan', label: '规划今日', icon: '✦' },
      { id: 'focus', label: '专注计时', icon: '◌' },
    ],
  },
  {
    id: 'planning',
    label: '计划',
    items: [
      { id: 'planner', label: '日程列表', icon: '▤' },
      { id: 'calendar', label: '日历', icon: '□' },
      { id: 'upcoming', label: '未来 7 天', icon: '↗' },
      { id: 'overdue', label: '已逾期', icon: '!' },
    ],
  },
  {
    id: 'organize',
    label: '整理',
    items: [
      { id: 'inbox', label: '收集箱', icon: '↓' },
      { id: 'unscheduled', label: '未排期', icon: '◇' },
      { id: 'obsidian', label: 'Markdown 笔记', icon: 'MD' },
      { id: 'sections', label: '分类', icon: '⬡' },
    ],
  },
  {
    id: 'system',
    label: '系统',
    items: [
      { id: 'notifications', label: '通知设置', icon: '♧' },
      { id: 'shortcuts', label: '快捷键', icon: '⌘' },
    ],
  },
]

export const navigationItems = navigationGroups.flatMap((group) => group.items)

export const navigationShortcuts = navigationItems
  .slice(0, 10)
  .map((item, index) => ({ item, key: String((index + 1) % 10) }))
