import { effectiveStatus } from '../../shared/planner'
import { todayKey } from '../lib/dates'
import { useState } from 'react'
import type { Task } from '../features/tasks/types'
import { viewUrl, followLink } from '../app/routes'
import { useSearch } from '../features/tasks/useSearch'
import { Dialog } from './Dialog'

export function SearchModal({ tasks, onClose }: { tasks: Task[]; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const response = useSearch(query)
  const results = query.trim() ? (response?.rows ?? []) : tasks.slice(0, 12)
  return (
    <Dialog wide label="搜索任务和笔记" onClose={onClose}>
      <div className="modal-header">
        <h2>搜索任务和笔记</h2>
        <button className="button" onClick={onClose}>
          关闭
        </button>
      </div>
      <input
        className="field search-field"
        aria-label="搜索任务和笔记"
        data-initial-focus
        placeholder="搜索标题、备注或分类…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'ArrowDown') {
            const first = e.currentTarget.parentElement?.querySelector<HTMLAnchorElement>('.search-result')
            if (first) {
              e.preventDefault()
              if (e.key === 'Enter') first.click()
              else first.focus()
            }
          }
        }}
      />
      <div className="search-results">
        {results.map((task) => {
          const url =
            task.kind === 'note' ? viewUrl('obsidian', { note: task.id }) : viewUrl('dashboard', { task: task.id })
          return (
            <a
              href={url}
              className="search-result"
              key={task.id}
              onClick={(event) => {
                followLink(event, url)
                if (event.defaultPrevented) onClose()
              }}
            >
              <div>
                <strong>{task.title}</strong>
                <span>{task.notes || task.source_path || task.section_name || '收集箱'}</span>
              </div>
              <span className="pill">{task.kind === 'note' ? 'Note' : effectiveStatus(task,todayKey())}</span>
            </a>
          )
        })}
      </div>
      {response?.error && <p role="alert">{response.error}</p>}
      {!results.length && !response?.error && (
        <p role="status">{query && !response ? '正在搜索…' : '没有匹配的记录。'}</p>
      )}
    </Dialog>
  )
}
