import { MarkdownPreview } from '../../../components/MarkdownPreview'
import type { Task } from '../../tasks/types'
import { fileName, notePath, noteWordCount } from '../utils'

interface NotebookEditorProps {
  draft: string
  isDirty: boolean
  isEditing: boolean
  isFullscreen: boolean
  note: Task | null
  pathDraft: string
  onCancel: () => void
  onDelete: () => void
  onDownload: () => void
  onDraftChange: (value: string) => void
  onEdit: () => void
  onFullscreenToggle: () => void
  onPathChange: (value: string) => void
  busy: boolean
  onSave: () => void
}

export function NotebookEditor({
  draft,
  isDirty,
  isEditing,
  isFullscreen,
  note,
  pathDraft,
  onCancel,
  onDelete,
  onDownload,
  onDraftChange,
  onEdit,
  onFullscreenToggle,
  onPathChange,
  busy,
  onSave,
}: NotebookEditorProps) {
  return (
    <article className={`obsidian-vault__note ${isFullscreen ? 'is-fullscreen' : ''}`}>
      {note ? (
        <>
          <div className="obsidian-vault__note-header">
            <div>
              <p className="obsidian-vault__label">
                {isDirty ? '有未保存的更改' : '已保存'} · {noteWordCount(isEditing ? draft : (note.notes ?? ''))}{' '}
                字
              </p>
              <input
                className="field obsidian-vault__name-input"
                aria-label="笔记路径"
                readOnly={!isEditing}
                disabled={busy}
                onChange={(event) => onPathChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && isEditing) onSave()
                }}
                value={pathDraft}
              />
            </div>
            <div className="inline-actions obsidian-vault__icon-actions">
              {isEditing ? (
                <>
                  <button
                    className="icon-button icon-button--primary"
                    disabled={busy}
                    aria-label="保存笔记"
                    onClick={onSave}
                    title="保存"
                    type="button"
                  >
                    ✓
                  </button>
                  <button
                    className="icon-button"
                    disabled={busy}
                    aria-label="关闭编辑器"
                    onClick={onCancel}
                    title="取消"
                    type="button"
                  >
                    ×
                  </button>
                </>
              ) : (
                <button className="icon-button" aria-label="编辑笔记" onClick={onEdit} title="编辑" type="button">
                  ✎
                </button>
              )}
              <button
                aria-label="下载 Markdown 文件"
                className="icon-button"
                onClick={onDownload}
                title="下载 .md 文件"
                type="button"
              >
                ↓
              </button>
              <button
                className="icon-button"
                aria-label={isFullscreen ? '退出全屏' : '全屏'}
                onClick={onFullscreenToggle}
                title={isFullscreen ? '退出全屏' : '全屏'}
                type="button"
              >
                {isFullscreen ? '↙' : '⛶'}
              </button>
              <button
                className="icon-button icon-button--danger"
                disabled={busy}
                aria-label="删除笔记"
                onClick={onDelete}
                title={`删除 ${fileName(notePath(note))}`}
                type="button"
              >
                🗑
              </button>
            </div>
          </div>
          <div className={`obsidian-vault__note-body ${isEditing ? 'is-editing' : ''}`}>
            {isEditing ? (
              <textarea
                aria-label="Markdown 格式"
                disabled={busy}
                className="textarea obsidian-vault__editor"
                onChange={(event) => onDraftChange(event.target.value)}
                spellCheck
                value={draft}
              />
            ) : (
              <MarkdownPreview value={note.notes ?? ''} />
            )}
          </div>
        </>
      ) : (
        <div className="obsidian-vault__empty-note">选择一个 Markdown 文件。</div>
      )}
    </article>
  )
}
