import { Dialog } from './Dialog'
import { useState } from 'react'
import type { RecurrenceType, Task, TaskInput } from '../features/tasks/types'
import { formatRecurrenceLabel, getTaskWeekday } from '../features/tasks/utils'

type RecurrenceModalProps = {
  task: Task
  onClose: () => void
  onUpdateTask: (id: number, input: TaskInput) => Promise<void>
}

const recurrenceTypes: Array<RecurrenceType | 'none'> = ['none', 'daily', 'weekly', 'monthly']
const weekdays = [
  { value: '1', label: '周一' },
  { value: '2', label: '周二' },
  { value: '3', label: '周三' },
  { value: '4', label: '周四' },
  { value: '5', label: '周五' },
  { value: '6', label: '周六' },
  { value: '0', label: '周日' },
]

function parseDays(days: string | null, fallbackDate: string | null) {
  const fallback = getTaskWeekday(fallbackDate)
  return new Set((days || fallback || '').split(',').filter(Boolean))
}

function serializeDays(days: Set<string>) {
  return weekdays
    .map((day) => day.value)
    .filter((day) => days.has(day))
    .join(',')
}

export function RecurrenceModal({ task, onClose, onUpdateTask }: RecurrenceModalProps) {
  const [revision] = useState(task.revision)
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType | 'none'>(task.recurrence_type ?? 'none')
  const [recurrenceInterval, setRecurrenceInterval] = useState(task.recurrence_interval?.toString() ?? '1')
  const [recurrenceDays, setRecurrenceDays] = useState(() => parseDays(task.recurrence_days, task.date))
  const [recurrenceUntil, setRecurrenceUntil] = useState(task.recurrence_until ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const preview = formatRecurrenceLabel({
    ...task,
    recurrence_type: recurrenceType === 'none' ? null : recurrenceType,
    recurrence_interval: Number(recurrenceInterval) || 1,
    recurrence_days: recurrenceType === 'weekly' ? serializeDays(recurrenceDays) : null,
    recurrence_until: recurrenceUntil || null,
  })

  function toggleWeekday(day: string) {
    setRecurrenceDays((current) => {
      const next = new Set(current)
      if (next.has(day)) next.delete(day)
      else next.add(day)
      return next
    })
  }

  async function save() {
    const selectedDays = serializeDays(recurrenceDays)

    setIsSaving(true)
    try {
      await onUpdateTask(task.id, {
        expectedRevision: revision,
        recurrence_type: recurrenceType === 'none' ? null : recurrenceType,
        recurrence_interval: recurrenceType === 'none' ? null : Number(recurrenceInterval) || 1,
        recurrence_days: recurrenceType === 'weekly' ? selectedDays || null : null,
        recurrence_until: recurrenceType === 'none' ? null : recurrenceUntil || null,
      })
      onClose()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '无法保存重复规则')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog label="设置重复规则" onClose={onClose}>
      <div className="modal-header">
        <div>
          <h2 className="modal-title">重复任务</h2>
          <p className="view-description">{task.title}</p>
        </div>
        <button className="button" onClick={onClose} type="button">
          关闭
        </button>
      </div>

      <div className="form-grid">
        {error && <p role="alert">{error}</p>}
        <label className="form-label">
          重复
          <select
            className="select"
            onChange={(event) => setRecurrenceType(event.target.value as RecurrenceType | 'none')}
            value={recurrenceType}
          >
            {recurrenceTypes.map((item) => (
              <option key={item} value={item}>
                {({ none: '不重复', daily: '每天', weekly: '每周', monthly: '每月' } as Record<string, string>)[item]}
              </option>
            ))}
          </select>
        </label>

        {recurrenceType !== 'none' && (
          <>
            <label className="form-label">
              {recurrenceType === 'daily' && '每隔 N 天重复'}
              {recurrenceType === 'weekly' && '每隔 N 周，于以下日期重复'}
              {recurrenceType === 'monthly' && '每隔 N 个月重复'}
              <input
                className="field"
                min="1"
                onChange={(event) => setRecurrenceInterval(event.target.value)}
                type="number"
                value={recurrenceInterval}
              />
            </label>

            {recurrenceType === 'weekly' && (
              <div className="form-label">
                重复日期
                <div className="weekday-picker">
                  {weekdays.map((day) => (
                    <button
                      className={`weekday-button ${recurrenceDays.has(day.value) ? 'is-selected' : ''}`}
                      key={day.value}
                      aria-pressed={recurrenceDays.has(day.value)}
                      onClick={() => toggleWeekday(day.value)}
                      type="button"
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
                <span className="field-hint">如果未选择日期，将按任务日期对应的星期几重复。</span>
              </div>
            )}

            {recurrenceType === 'monthly' && (
              <p className="field-hint">
                每月在同一日期重复。如果当月天数较少，则使用该月最后一天。
              </p>
            )}

            <label className="form-label">
              重复截止日期
              <input
                className="field"
                onChange={(event) => setRecurrenceUntil(event.target.value)}
                type="date"
                value={recurrenceUntil}
              />
            </label>
          </>
        )}

        {preview && <span className="pill pill--recurring">{preview}</span>}

        <button className="button button--primary" disabled={isSaving} onClick={save} type="button">
          {isSaving ? '正在保存…' : '保存重复规则'}
        </button>
      </div>
    </Dialog>
  )
}
