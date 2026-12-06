import { effectiveStatus } from '../../shared/planner'
import { todayKey } from '../lib/dates'
import { viewUrl, followLink } from '../app/routes'
import { useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { SectionPicker } from '../components/SectionPicker'
import { TaskForm } from '../components/TaskForm'
import type { Section } from '../features/sections/types'
import type { Task, TaskInput, TaskPriority, TaskStatus } from '../features/tasks/types'
import { sortTasks } from '../features/tasks/utils'
import { importTasks, type ImportReport } from '../features/tasks/api'
import { addMonths, formatDateKey, formatMonthLabel, getMonthCalendarDays, monthKey } from '../lib/dates'

type CalendarViewProps = {
  selectedDate: string | null
  month: string
  onSelect: (date: string | null, month: string) => void
  sections: Section[]
  tasks: Task[]
  onCreateTask: (input: TaskInput) => Promise<void>
  onImported: (report: ImportReport) => Promise<void>
}

const statuses: Array<'all' | TaskStatus> = ['all', 'pending', 'in_progress', 'done', 'cancelled', 'postponed']
const priorities: Array<'all' | TaskPriority> = ['all', 'low', 'normal', 'high', 'urgent']

function createRequestKey() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (value) => value.toString(16).padStart(2, '0')).join('')
}

export function CalendarView({ sections, tasks, onCreateTask, onImported, selectedDate, month, onSelect }: CalendarViewProps) {
  const [sectionId, setSectionId] = useState<number | null>(null)
  const [status, setStatus] = useState<'all' | TaskStatus>('all')
  const [priority, setPriority] = useState<'all' | TaskPriority>('all')
  const [file, setFile] = useState<File | null>(null)
  const [requestKey, setRequestKey] = useState('')
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState('')
  const [report, setReport] = useState<ImportReport | null>(null)
  const calendarDays = getMonthCalendarDays(month)
  const currentMonth = monthKey()
  const visibleTasks = tasks.filter((task) => {
    if (!task.date) return false
    if (sectionId !== null && (task.section_id ?? -1) !== sectionId) return false
    if (status !== 'all' && effectiveStatus(task, todayKey()) !== status) return false
    if (priority !== 'all' && task.priority !== priority) return false
    return true
  })
  const selectedTasks = selectedDate ? sortTasks(visibleTasks.filter((task) => task.date === selectedDate)) : []

  async function submitImport() {
    if (!file || importing) return
    const key = requestKey || createRequestKey()
    setRequestKey(key)
    setImporting(true)
    setImportError('')
    try {
      const result = await importTasks(file, key)
      setReport(result)
      await onImported(result)
    } catch (cause) {
      setImportError(cause instanceof Error ? cause.message : '导入失败，请重试')
    } finally {
      setImporting(false)
    }
  }

  return (
    <section className="view">
      <div className="view-header">
        <div>
          <p className="view-eyebrow">日历</p>
          <h2 className="view-title">日历视图</h2>
          <p className="view-description">按月查看任务，使用分类颜色和每日摘要，也可快速创建任务。</p>
        </div>
      </div>

      <div className="calendar-monthbar card card--pad">
        <div>
          <p className="view-eyebrow">当前月份</p>
          <h3 className="calendar-monthbar__title">{formatMonthLabel(month)}</h3>
          <p className="calendar-monthbar__meta">当前月份：{formatMonthLabel(currentMonth)}</p>
        </div>
        <div className="inline-actions">
          <button className="button" onClick={() => onSelect(null, addMonths(month, -1))} type="button">
            Previous
          </button>
          <button className="button button--primary" onClick={() => onSelect(null, currentMonth)} type="button">
            当前月份
          </button>
          <button className="button" onClick={() => onSelect(null, addMonths(month, 1))} type="button">
            Next
          </button>
        </div>
      </div>

      <div className="calendar-toolbar card card--pad">
        <SectionPicker filter sections={sections} value={sectionId} onChange={setSectionId} />
        <select
          aria-label="按状态筛选"
          className="select"
          onChange={(event) => setStatus(event.target.value as TaskStatus | 'all')}
          value={status}
        >
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item === 'all' ? '所有状态' : (({ pending: '待办', in_progress: '进行中', done: '已完成', cancelled: '已取消', postponed: '已延期' } as Record<string, string>)[item] ?? item)}
            </option>
          ))}
        </select>
        <select
          aria-label="按优先级筛选"
          className="select"
          onChange={(event) => setPriority(event.target.value as TaskPriority | 'all')}
          value={priority}
        >
          {priorities.map((item) => (
            <option key={item} value={item}>
              {item === 'all' ? '所有优先级' : (({ low: '低', normal: '普通', high: '高', urgent: '紧急' } as Record<string, string>)[item] ?? item)}
            </option>
          ))}
        </select>
      </div>

      <section className="card card--pad calendar-import" aria-labelledby="calendar-import-title">
        <div>
          <h3 id="calendar-import-title" className="card-title">批量导入日程</h3>
          <p className="view-description">选择 CSV、Excel（.xlsx/.xls）文件。表头必需包含「标题」或 title；日期使用 YYYY-MM-DD，时间使用 HH:mm。</p>
          <p className="calendar-import__fields">可选列：日期、开始时间、结束时间、备注、优先级、状态、类型、全天、分类编号。优先级和状态请使用 API 值，如 normal、pending。</p>
        </div>
        <div className="inline-actions">
          <input
            aria-label="选择 CSV 或 Excel 文件"
            accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            className="input"
            onChange={(event) => {
              const next = event.target.files?.[0] ?? null
              setFile(next)
              setRequestKey(next ? createRequestKey() : '')
              setReport(null)
              setImportError('')
            }}
            type="file"
          />
          <button className="button button--primary" disabled={!file || importing} onClick={submitImport} type="button">
            {importing ? '正在导入…' : '导入文件'}
          </button>
        </div>
        {importError && <p className="form-error" role="alert">{importError}</p>}
        {report && <div className="calendar-import__report" role="status">
          <strong>已导入 {report.imported} 条，失败 {report.failed} 条</strong>
          {report.results.filter((result) => result.error).map((result) => (
            <p key={result.row}>第 {result.row} 行：{result.error}</p>
          ))}
        </div>}
      </section>

      <div className="calendar-layout">
        <div className="card calendar-card">
          <div className="calendar-weekdays">
            {['周一', '周二', '周三', '周四', '周五', '周六', '周日'].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className="calendar-grid">
            {calendarDays.map((day) => {
              const dayTasks = sortTasks(visibleTasks.filter((task) => task.date === day.key))

              return (
                <button
                  className={`calendar-day ${day.isCurrentMonth ? '' : 'is-muted'} ${day.isToday ? 'is-today' : ''} ${
                    selectedDate === day.key ? 'is-selected' : ''
                  }`}
                  aria-label={day.key}
                  aria-pressed={selectedDate === day.key}
                  key={day.key}
                  onClick={() => onSelect(day.key, day.key.slice(0, 7))}
                  type="button"
                >
                  <span className="calendar-day__number">{day.day}</span>
                  <span className="calendar-day__count">{dayTasks.length}</span>
                  <span className="calendar-day__tasks">
                    {dayTasks.slice(0, 3).map((task) => (
                      <span
                        className={`calendar-task ${task.type === 'time_block' ? 'is-time-block' : ''}`}
                        key={task.id}
                      >
                        <span style={{ background: task.section_color ?? '#9CA3AF' }} />
                        {task.type === 'time_block' ? 'block ' : ''}
                        {task.start_time ? `${task.start_time} ` : ''}
                        {task.title}
                      </span>
                    ))}
                    {dayTasks.length > 3 && <span className="calendar-more">另有 {dayTasks.length - 3} 项</span>}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <aside className="card card--pad">
          <h3 className="card-title">
            {selectedDate ? `在 ${formatDateKey(selectedDate)} 创建任务` : '选择日期'}
          </h3>
          {selectedDate ? (
            <TaskForm
              compact
              defaults={{ date: selectedDate }}
              sections={sections}
              submitLabel="添加任务"
              onSubmit={(input) => onCreateTask({ ...input, date: selectedDate })}
            />
          ) : (
            <EmptyState title="尚未选择日期" detail="点击日历中的日期以创建定时任务。" />
          )}

          <h3 className="card-title" style={{ marginTop: 20 }}>
            当日摘要
          </h3>
          <div className="task-list">
            {selectedTasks.length === 0 ? (
              <EmptyState title="没有任务" detail="当前筛选条件下，这一天没有可显示的任务。" />
            ) : (
              selectedTasks.map((task) => (
                <div className={`mini-task ${task.type === 'time_block' ? 'is-time-block' : ''}`} key={task.id}>
                  <span style={{ background: task.section_color ?? '#9CA3AF' }} />
                  <a
                    href={viewUrl('calendar', { date: selectedDate, task: task.id })}
                    onClick={(event) =>
                      followLink(event, viewUrl('calendar', { date: selectedDate, task: task.id }))
                    }
                  >
                    {task.title}
                  </a>
                  <em>
                    {task.type === 'time_block' ? 'block ' : ''}
                    {task.start_time ?? '未定时间'}
                    {task.end_time ? `-${task.end_time}` : ''}
                  </em>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </section>
  )
}
