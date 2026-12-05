import { EmptyState } from '../components/EmptyState'
import { TaskCard } from '../components/TaskCard'
import { TaskForm } from '../components/TaskForm'
import type { Section } from '../features/sections/types'
import type { Task, TaskInput } from '../features/tasks/types'
import { sortTasks } from '../features/tasks/utils'

type InboxViewProps = {
  sections: Section[]
  tasks: Task[]
  onCreateTask: (input: TaskInput) => Promise<void>
  onDeleteTask: (id: number) => Promise<void>
  onToggleTask: (id: number) => Promise<void>
  onUpdateTask: (id: number, input: TaskInput) => Promise<void>
}

export function InboxView({ sections, tasks, onCreateTask, onDeleteTask, onToggleTask, onUpdateTask }: InboxViewProps) {
  const inboxTasks = sortTasks(tasks.filter((task) => task.section_id === null && task.status !== 'done'))

  return (
    <section className="view">
      <div className="view-header">
        <div>
          <p className="view-eyebrow">收集箱</p>
          <h2 className="view-title">快速记录</h2>
          <p className="view-description">{inboxTasks.length} 项尚未归类的待办任务。</p>
        </div>
      </div>

      <div className="content-grid">
        <div className="card card--pad">
          <h3 className="card-title">收集箱任务</h3>
          <div className="task-list">
            {inboxTasks.length === 0 ? (
              <EmptyState title="收集箱为空" detail="先把待整理的任务记录在这里。" />
            ) : (
              inboxTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  sections={sections}
                  task={task}
                  onDelete={onDeleteTask}
                  onToggle={onToggleTask}
                  onUpdate={onUpdateTask}
                />
              ))
            )}
          </div>
        </div>

        <aside className="card card--pad">
          <h3 className="card-title">记录任务</h3>
          <TaskForm compact sections={sections} submitLabel="添加到收集箱" onSubmit={onCreateTask} />
        </aside>
      </div>
    </section>
  )
}
