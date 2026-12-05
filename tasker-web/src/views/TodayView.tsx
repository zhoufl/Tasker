import { nextTimedTask, getEffectiveDayPeriod } from '../features/tasks/utils'
import { EmptyState } from '../components/EmptyState'
import { TaskCard } from '../components/TaskCard'
import { TaskForm } from '../components/TaskForm'
import type { Section } from '../features/sections/types'
import type { Task, TaskInput } from '../features/tasks/types'
import {
  dayPeriods,
  formatDuration,
  getTaskDurationMinutes,
  getTasksByPeriod,
  getTimelineTasks,
  periodLabels,
  sortTasks,
} from '../features/tasks/utils'
import { formatDateKey, isBeforeToday, todayKey } from '../lib/dates'

type TodayViewProps = {
  sections: Section[]
  tasks: Task[]
  onCreateTask: (input: TaskInput) => Promise<void>
  onDeleteTask: (id: number) => Promise<void>
  onToggleTask: (id: number) => Promise<void>
  onUpdateTask: (id: number, input: TaskInput) => Promise<void>
  showCompleted?: boolean
  onOpenPlan: () => void
}

function getCurrentBlock(tasks: Task[]) {
  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()

  return tasks.find((task) => {
    if (!task.start_time || !task.end_time || task.status === 'done') return false

    const [startHour, startMinute] = task.start_time.split(':').map(Number)
    const [endHour, endMinute] = task.end_time.split(':').map(Number)
    const startMinutes = startHour * 60 + startMinute
    const endMinutes = endHour * 60 + endMinute

    return currentMinutes >= startMinutes && currentMinutes < endMinutes
  })
}

export function TodayView({
  sections,
  tasks,
  onCreateTask,
  onDeleteTask,
  onToggleTask,
  onUpdateTask,
  showCompleted = true,
  onOpenPlan,
}: TodayViewProps) {
  const today = todayKey()
  const todayTasks = sortTasks(tasks.filter((task) => task.date === today))
  const overdue = sortTasks(tasks.filter((task) => isBeforeToday(task.date) && task.status !== 'done'))
  const urgent = sortTasks(tasks.filter((task) => task.priority === 'urgent' && task.status !== 'done'))
  const completed = todayTasks.filter((task) => task.status === 'done').length
  const nextTask = nextTimedTask(todayTasks)
  const currentBlock = getCurrentBlock(todayTasks)
  const timelineTasks = getTimelineTasks(
    showCompleted ? todayTasks : todayTasks.filter((task) => task.status !== 'done'),
  )
  const periodTasks = getTasksByPeriod(
    showCompleted ? tasks : tasks.filter((task) => task.status !== 'done'),
    today,
  )
  const unplannedToday = sortTasks(
    todayTasks.filter((task) => getEffectiveDayPeriod(task) === null && (showCompleted || task.status !== 'done')),
  )
  const activeSections = sections
    .map((section) => ({
      section,
      count: todayTasks.filter((task) => task.section_id === section.id && task.status !== 'done').length,
    }))
    .filter((item) => item.count > 0)

  return (
    <section className="view">
      <div className="view-header">
        <div>
          <p className="view-eyebrow">{formatDateKey(today)}</p>
          <h2 className="view-title">今日指挥台</h2>
          <p className="view-description">
            完成进度 {completed}/{todayTasks.length}。下一个任务：{' '}
            {nextTask ? `${nextTask.start_time} ${nextTask.title}` : '暂无'}
          </p>
        </div>
        <button className="button button--primary" onClick={onOpenPlan} type="button">
          规划今日
        </button>
      </div>

      <div className="stat-grid">
        <div className="card stat">
          <div className="stat__value">
            {completed}/{todayTasks.length}
          </div>
          <div className="stat__label">今日已完成</div>
        </div>
        <div className="card stat">
          <div className="stat__value">{overdue.length}</div>
          <div className="stat__label">已逾期</div>
        </div>
        <div className="card stat">
          <div className="stat__value">{urgent.length}</div>
          <div className="stat__label">紧急待办</div>
        </div>
        <div className="card stat">
          <div className="stat__value">{activeSections.length}</div>
          <div className="stat__label">有任务的分类</div>
        </div>
      </div>

      <div className="command-grid">
        <div className="card card--pad command-card">
          <h3 className="card-title">当前时段</h3>
          {currentBlock ? (
            <div className="command-focus">
              <span className="pill">
                {currentBlock.start_time} to {currentBlock.end_time}
              </span>
              <strong>{currentBlock.title}</strong>
              <span>{currentBlock.section_name ?? '收集箱'}</span>
            </div>
          ) : (
            <p className="view-description">当前没有进行中的定时任务。</p>
          )}
        </div>

        <div className="card card--pad command-card">
          <h3 className="card-title">下一个任务</h3>
          {nextTask ? (
            <div className="command-focus">
              <span className="pill">{nextTask.start_time ?? '未定时间'}</span>
              <strong>{nextTask.title}</strong>
              <span>{nextTask.section_name ?? '收集箱'}</span>
            </div>
          ) : (
            <p className="view-description">没有已安排时间的任务。</p>
          )}
        </div>

        <div className="card card--pad command-card">
          <h3 className="card-title">进行中的分类</h3>
          <div className="section-chips">
            {activeSections.length === 0 ? (
              <span className="pill">暂无</span>
            ) : (
              activeSections.map(({ section, count }) => (
                <span className="pill section-chip" key={section.id}>
                  <span style={{ background: section.color }} />
                  {section.name} {count}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="content-grid">
        <div className="plan-blocks">
          <div className="card card--pad">
            <div className="day-group__title">
              <span>时间线</span>
              <span>{timelineTasks.length}</span>
            </div>
            <div className="timeline-list">
              {timelineTasks.length === 0 ? (
                <EmptyState title="没有定时任务" detail="添加开始和结束时间，或将任务设为时段。" />
              ) : (
                timelineTasks.map((task) => {
                  const duration = formatDuration(getTaskDurationMinutes(task))

                  return (
                    <div
                      className={`timeline-item ${task.type === 'time_block' ? 'is-time-block' : ''}`}
                      key={task.id}
                    >
                      <div className="timeline-item__time">
                        <strong>{task.start_time}</strong>
                        <span>{task.end_time ?? duration ?? ''}</span>
                      </div>
                      <div className="timeline-item__body">
                        <span
                          className="timeline-item__accent"
                          style={{ background: task.section_color ?? '#9CA3AF' }}
                        />
                        <div>
                          <strong>{task.title}</strong>
                          <span>{task.type === 'time_block' ? '时段' : (task.section_name ?? '收集箱')}</span>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {dayPeriods.map((period) => (
            <div className="card card--pad plan-block" key={period}>
              <div className="day-group__title">
                <span>{periodLabels[period]}</span>
                <span>{periodTasks[period].filter((task) => task.status !== 'done').length} 项待办</span>
              </div>
              <div className="task-list">
                {periodTasks[period].length === 0 ? (
                  <EmptyState title="还没有任务" detail={`使用“规划今日”安排${periodLabels[period]}的任务。`} />
                ) : (
                  periodTasks[period].map((task) => (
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
          ))}

          <div className="card card--pad">
            <div className="day-group__title">
              <span>今日未规划</span>
              <span>{unplannedToday.length}</span>
            </div>
            <div className="task-list">
              {unplannedToday.length === 0 ? (
                <EmptyState title="任务都已安排" detail="今天所有待办任务都已分配到时段。" />
              ) : (
                unplannedToday.map((task) => (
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
        </div>

        <aside className="card card--pad">
          <h3 className="card-title">添加今日任务</h3>
          <TaskForm
            compact
            defaults={{ date: today }}
            sections={sections}
            submitLabel="添加到今日"
            onSubmit={(input) => onCreateTask({ ...input, date: today })}
          />

          <h3 className="card-title" style={{ marginTop: 20 }}>
            紧急任务
          </h3>
          <div className="task-list">
            {urgent.slice(0, 3).map((task) => (
              <TaskCard
                key={task.id}
                readonly
                sections={sections}
                task={task}
                onDelete={onDeleteTask}
                onToggle={onToggleTask}
                onUpdate={onUpdateTask}
              />
            ))}
            {urgent.length === 0 && <EmptyState title="没有紧急任务" detail="当前没有标记为紧急的任务。" />}
          </div>

          <h3 className="card-title" style={{ marginTop: 20 }}>
            已逾期
          </h3>
          <div className="task-list">
            {overdue.slice(0, 4).map((task) => (
              <TaskCard
                key={task.id}
                readonly
                sections={sections}
                task={task}
                onDelete={onDeleteTask}
                onToggle={onToggleTask}
                onUpdate={onUpdateTask}
              />
            ))}
            {overdue.length === 0 && (
              <EmptyState title="没有逾期任务" detail="很好，所有任务都没有落后。" />
            )}
          </div>
        </aside>
      </div>
    </section>
  )
}
