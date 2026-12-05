import { useState } from 'react'
import { ObsidianDropzone } from '../../../components/ObsidianDropzone'
import type { ObsidianImport } from '../../import/obsidian'
import type { Section } from '../../sections/types'

interface NotebookSidebarProps {
  activeSectionId: number | null
  noteCounts: Map<number, number>
  sections: Section[]
  onCreate: (name: string) => Promise<void>
  onImport: (input: ObsidianImport) => Promise<string | void>
  onSelect: (section: Section) => void
}

export function NotebookSidebar({
  activeSectionId,
  noteCounts,
  sections,
  onCreate,
  onImport,
  onSelect,
}: NotebookSidebarProps) {
  const [name, setName] = useState('')

  async function createNotebook() {
    const nextName = name.trim()
    if (!nextName) return
    try {
      await onCreate(nextName)
      setName('')
    } catch {
      /* Keep the name for retry or a cancelled navigation. */
    }
  }

  return (
    <aside className="obsidian-vault__folders" aria-label="Markdown 文件夹">
      <ObsidianDropzone
        compact
        buttonLabel="新建文件夹"
        description="拖放 ZIP 压缩包或 .md 文件以创建文件夹。"
        onImport={onImport}
        title="导入笔记"
      />
      <div className="obsidian-vault__quick-create">
        <input
          aria-label="新笔记库名称"
          className="field"
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void createNotebook()
          }}
          placeholder="新导入名称"
          value={name}
        />
        <button className="button button--primary" onClick={createNotebook} type="button">
          Create
        </button>
      </div>
      <div className="obsidian-vault__section-list">
        <p className="obsidian-vault__label">文件夹</p>
        {sections.length === 0 ? (
          <p className="obsidian-vault__empty">还没有 Markdown 文件夹。</p>
        ) : (
          sections.map((section) => (
            <button
              className={`obsidian-vault__folder ${activeSectionId === section.id ? 'is-active' : ''}`}
              key={section.id}
              onClick={() => onSelect(section)}
              type="button"
            >
              <span className="obsidian-vault__folder-accent" style={{ background: section.color }} />
              <span>
                <strong>{section.name}</strong>
                <small>{noteCounts.get(section.id) ?? 0} 篇笔记</small>
              </span>
            </button>
          ))
        )}
      </div>
    </aside>
  )
}
