import { nextTimedTask } from '../features/tasks/utils'
import { EmptyState } from '../components/EmptyState'
import { ProductivityHeatmap } from '../components/ProductivityHeatmap'
import { TaskCard } from '../components/TaskCard'
import { TaskForm } from '../components/TaskForm'
import type { Section } from '../features/sections/types'
import type { StatsOverview } from '../features/stats/types'
import type { Task, TaskInput } from '../features/tasks/types'
import { sortTasks } from '../features/tasks/utils'
import { todayKey } from '../lib/dates'

type DashboardViewProps = {
  sections: Section[]
  tasks: Task[]
  onCreateTask: (input: TaskInput) => Promise<void>
  onDeleteTask: (id: number) => Promise<void>
  onToggleTask: (id: number) => Promise<void>
  onUpdateTask: (id: number, input: TaskInput) => Promise<void>
  statsError: boolean
  stats: StatsOverview | null
}

export function DashboardView({
  sections,
  tasks,
  onCreateTask,
  onDeleteTask,
  onToggleTask,
  onUpdateTask,
  stats,
  statsError,
}: DashboardViewProps) {
  const today = todayKey()
  const todayTasks = sortTasks(tasks.filter((task) => task.date === today))
  const looseCount = tasks.filter(
    (task) => (task.section_id === null || task.date === null) && task.status !== 'done',
  ).length
  const urgentCount = tasks.filter((task) => task.priority === 'urgent' && task.status !== 'done').length
  const nextTask = nextTimedTask(todayTasks)
  const pendingSections = stats?.sections.filter((section) => section.pending > 0).slice(0, 6) ?? []

  return (
    <section className="view">
      <div className="view-header">
        <div>
          <p className="view-eyebrow">总览</p>
          <h2 className="view-title">个人效率面板</h2>
          <p className="view-description">查看任务进展、完成记录和需要关注的事项。</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="card stat">
          <div className="stat__value">{stats?.totals.completed_today ?? '—'}</div>
          <div className="stat__label">今日已完成</div>
        </div>
        <div className="card stat">
          <div className="stat__value">{stats?.totals.completed_week ?? '—'}</div>
          <div className="stat__label">近 7 天已完成</div>
        </div>
        <div className="card stat">
          <div className="stat__value">{stats?.totals.current_streak ?? '—'}</div>
          <div className="stat__label">连续完成天数</div>
        </div>
        <div className="card stat">
          <div className="stat__value">
            {stats?.totals.pending_total ?? tasks.filter((task) => task.status !== 'done').length}
          </div>
          <div className="stat__label">待办总数</div>
        </div>
      </div>

      <div className="card card--pad">
        <div className="day-group__title">
          <span>效率热力图</span>
          <span>最近 3 个月</span>
        </div>
        {stats ? (
          <ProductivityHeatmap days={stats.heatmap} from={stats.range.from} to={stats.range.to} />
        ) : (
          <EmptyState
            title={statsError ? '统计数据不可用' : '正在加载统计数据…'}
            detail={statsError ? '重试以查看任务完成记录。' : '完成记录将在此处显示。'}
          />
        )}
      </div>

      <div className="dashboard-grid">
        <div className="card card--pad">
          <h3 className="card-title">今日</h3>
          <div className="task-list">
            {todayTasks.length === 0 ? (
              <EmptyState title="今天还没有任务" detail="添加今日任务，或从“未排期”中安排一项。" />
            ) : (
              todayTasks.map((task) => (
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
          <h3 className="card-title">快速记录</h3>
          <TaskForm compact sections={sections} submitLabel="添加到收集箱" onSubmit={onCreateTask} />

          <h3 className="card-title" style={{ marginTop: 20 }}>
            专注统计
          </h3>
          <div className="task-list">
            <div className="mini-task">
              <span style={{ background: stats?.totals.top_section?.section_color ?? '#9CA3AF' }} />
              <strong>
                {stats?.totals.top_section ? (stats.totals.top_section.section_name ?? '收集箱') : '—'}
              </strong>
              <em>任务最多的分类</em>
            </div>
            <div className="mini-task">
              <span style={{ background: '#F43F5E' }} />
              <strong>{urgentCount}</strong>
              <em>紧急任务</em>
            </div>
            <div className="mini-task">
              <span style={{ background: '#9CA3AF' }} />
              <strong>{looseCount}</strong>
              <em>未归类任务</em>
            </div>
          </div>

          <h3 className="card-title" style={{ marginTop: 20 }}>
            各分类待办
          </h3>
          <div className="task-list">
            {!stats ? (
              <p>{statsError ? '统计数据不可用。' : '正在加载统计数据…'}</p>
            ) : pendingSections.length === 0 ? (
              <EmptyState title="各分类暂无待办" detail="没有按分类归组的待办任务。" />
            ) : (
              pendingSections.map((section) => (
                <div className="mini-task" key={section.section_id ?? 'inbox'}>
                  <span style={{ background: section.section_color ?? '#9CA3AF' }} />
                  <strong>{section.section_name ?? '收集箱'}</strong>
                  <em>{section.pending} 项待办</em>
                </div>
              ))
            )}
          </div>

          <h3 className="card-title" style={{ marginTop: 20 }}>
            下一个任务
          </h3>
          {nextTask ? (
            <p className="view-description">
              <span className="pill">{nextTask.start_time}</span> {nextTask.title}
            </p>
          ) : (
            <p className="view-description">今天没有已安排时间的任务。</p>
          )}
        </aside>
      </div>
    </section>
  )
}
