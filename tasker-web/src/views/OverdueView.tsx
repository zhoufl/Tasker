import { EmptyState } from '../components/EmptyState'
import { TaskCard } from '../components/TaskCard'
import type { Section } from '../features/sections/types'
import type { Task, TaskInput } from '../features/tasks/types'
import { sortTasks } from '../features/tasks/utils'
import { addDays, isBeforeToday, todayKey } from '../lib/dates'

type OverdueViewProps = {
  sections: Section[]
  tasks: Task[]
  onDeleteTask: (id: number) => Promise<void>
  onToggleTask: (id: number) => Promise<void>
  onUpdateTask: (id: number, input: TaskInput) => Promise<void>
}

export function OverdueView({ sections, tasks, onDeleteTask, onToggleTask, onUpdateTask }: OverdueViewProps) {
  const overdue = sortTasks(tasks.filter((task) => isBeforeToday(task.date) && task.status !== 'done'))

  return (
    <section className="view">
      <div className="view-header">
        <div>
          <p className="view-eyebrow">已逾期</p>
          <h2 className="view-title">逾期任务</h2>
          <p className="view-description">为逾期事项重新安排可行的日期。</p>
        </div>
      </div>

      <div className="card card--pad">
        <div className="task-list">
          {overdue.length === 0 ? (
            <EmptyState title="没有逾期任务" detail="所有有日期的任务都在计划内。" />
          ) : (
            overdue.map((task) => (
              <div className="task-list" key={task.id}>
                <TaskCard
                  sections={sections}
                  task={task}
                  onDelete={onDeleteTask}
                  onToggle={onToggleTask}
                  onUpdate={onUpdateTask}
                />
                <div className="inline-actions">
                  <button
                    className="button"
                    onClick={() => void onUpdateTask(task.id, { date: todayKey() }).catch(() => {})}
                    type="button"
                  >
                    移到今天
                  </button>
                  <button
                    className="button"
                    onClick={() => void onUpdateTask(task.id, { date: addDays(todayKey(), 1) }).catch(() => {})}
                    type="button"
                  >
                    移到明天
                  </button>
                  <button
                    className="button button--danger"
                    onClick={() => void onUpdateTask(task.id, { status: 'cancelled' }).catch(() => {})}
                    type="button"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}
