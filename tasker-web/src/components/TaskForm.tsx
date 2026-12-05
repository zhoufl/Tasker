import { useRef, useState, type FormEvent } from 'react'
import type { Section } from '../features/sections/types'
import type { RecurrenceType, TaskInput, TaskPriority } from '../features/tasks/types'
import { SectionPicker } from './SectionPicker'

type TaskFormProps = {
  sections: Section[]
  compact?: boolean
  defaults?: TaskInput
  submitLabel?: string
  onSubmit: (input: TaskInput) => Promise<void>
}

const priorities: TaskPriority[] = ['low', 'normal', 'high', 'urgent']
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
const labels: Record<string, string> = {
  low: '低', normal: '普通', high: '高', urgent: '紧急', none: '不重复', daily: '每天', weekly: '每周', monthly: '每月',
}

export function TaskForm({
  sections,
  compact = false,
  defaults = {},
  submitLabel = '创建任务',
  onSubmit,
}: TaskFormProps) {
  const [title, setTitle] = useState(defaults.title ?? '')
  const [notes, setNotes] = useState(defaults.notes ?? '')
  const [sectionId, setSectionId] = useState<number | null>(defaults.section_id ?? null)
  const [date, setDate] = useState(defaults.date ?? '')
  const [startTime, setStartTime] = useState(defaults.start_time ?? '')
  const [priority, setPriority] = useState<TaskPriority>(defaults.priority ?? 'normal')
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType | 'none'>(defaults.recurrence_type ?? 'none')
  const [recurrenceInterval, setRecurrenceInterval] = useState(defaults.recurrence_interval?.toString() ?? '1')
  const [recurrenceDays, setRecurrenceDays] = useState(
    new Set((defaults.recurrence_days ?? '').split(',').filter(Boolean)),
  )
  const [recurrenceUntil, setRecurrenceUntil] = useState(defaults.recurrence_until ?? '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [error, setError] = useState('')
  const lastRequest = useRef({ payload: '', key: '' })
  function toggleWeekday(day: string) {
    setRecurrenceDays((current) => {
      const next = new Set(current)
      if (next.has(day)) next.delete(day)
      else next.add(day)
      return next
    })
  }

  function serializedWeekdays() {
    return weekdays
      .map((day) => day.value)
      .filter((day) => recurrenceDays.has(day))
      .join(',')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!title.trim()) {
      return
    }

    if (isSubmitting) return
    setError('')
    setIsSubmitting(true)
    const input: TaskInput = {
      title: title.trim(),
      notes: notes || null,
      section_id: sectionId,
      date: defaults.date ?? (date || null),
      start_time: startTime || null,
      priority,
      status: 'pending',
      type: 'task',
      recurrence_type: recurrenceType === 'none' ? null : recurrenceType,
      recurrence_interval: recurrenceType === 'none' ? null : Number(recurrenceInterval) || 1,
      recurrence_days: recurrenceType === 'weekly' ? serializedWeekdays() || null : null,
      recurrence_until: recurrenceType === 'none' ? null : recurrenceUntil || null,
    }
    const payload = JSON.stringify(input)
    if (lastRequest.current.payload !== payload) lastRequest.current = { payload, key: crypto.randomUUID() }
    try {
      await onSubmit({ ...input, requestKey: lastRequest.current.key })
      lastRequest.current = { payload: '', key: '' }
      setTitle('')
      setNotes('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '无法保存此任务')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <label className="form-label">
        标题
        <input
          className="field"
          onChange={(event) => setTitle(event.target.value)}
          required
          data-initial-focus
          placeholder="记录一个任务…"
          value={title}
        />
      </label>

      {!compact && (
        <label className="form-label">
          备注
          <textarea
            className="textarea"
            onChange={(event) => setNotes(event.target.value)}
            placeholder="可选备注"
            value={notes ?? ''}
          />
        </label>
      )}

      <div className="form-grid form-grid--columns">
        <label className="form-label">
          分类
          <SectionPicker sections={sections} value={sectionId} onChange={setSectionId} />
        </label>
        <label className="form-label">
          优先级
          <select
            className="select"
            onChange={(event) => setPriority(event.target.value as TaskPriority)}
            value={priority}
          >
            {priorities.map((item) => (
              <option key={item} value={item}>
                {labels[item]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="form-grid form-grid--columns">
        <label className="form-label">
          日期
          <input
            className="field"
            onChange={(event) => setDate(event.target.value)}
            type="date"
            readOnly={Boolean(defaults.date)}
            value={defaults.date ?? date}
          />
        </label>
        <label className="form-label">
          开始时间
          <input
            className="field"
            onChange={(event) => setStartTime(event.target.value)}
            type="time"
            value={startTime ?? ''}
          />
        </label>
      </div>

      {!compact && (
        <div className="form-grid form-grid--columns">
          <label className="form-label">
            重复
            <select
              className="select"
              onChange={(event) => setRecurrenceType(event.target.value as RecurrenceType | 'none')}
              value={recurrenceType}
            >
              {recurrenceTypes.map((item) => (
                <option key={item} value={item}>
                  {labels[item]}
                </option>
              ))}
            </select>
          </label>
          <label className="form-label">
            间隔
            <input
              className="field"
              disabled={recurrenceType === 'none'}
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
            </div>
          )}
          <label className="form-label">
            截止日期
            <input
              className="field"
              disabled={recurrenceType === 'none'}
              onChange={(event) => setRecurrenceUntil(event.target.value)}
              type="date"
              value={recurrenceUntil}
            />
          </label>
        </div>
      )}

      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <button className="button button--primary" disabled={isSubmitting} type="submit">
        {isSubmitting ? '正在保存…' : submitLabel}
      </button>
    </form>
  )
}
