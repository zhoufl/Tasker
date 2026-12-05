import { useState, type CSSProperties, type FormEvent } from 'react'
import { ObsidianDropzone } from '../components/ObsidianDropzone'
import type { ObsidianImport } from '../features/import/obsidian'
import type { Section, SectionInput } from '../features/sections/types'

type SectionsViewProps = {
  sections: Section[]
  onCreateSection: (input: SectionInput) => Promise<void>
  onDeleteSection: (id: number) => Promise<void>
  onImportObsidianNotes: (input: ObsidianImport) => Promise<string | void>
}

const defaultColors = ['#60A5FA', '#A78BFA', '#22C55E', '#F472B6', '#F59E0B', '#38BDF8', '#FB7185']

export function SectionsView({
  sections,
  onCreateSection,
  onDeleteSection,
  onImportObsidianNotes,
}: SectionsViewProps) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(defaultColors[0])
  const [description, setDescription] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!name.trim() || submitting) return
    setSubmitting(true)
    setError('')
    try {
      await onCreateSection({
        name: name.trim(),
        color,
        description: description.trim() || null,
      })

      setName('')
      setDescription('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '无法创建分类')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="view">
      <div className="view-header">
        <div>
          <p className="view-eyebrow">分类</p>
          <h2 className="view-title">领域与项目</h2>
          <p className="view-description">按项目整理任务，并按分类筛选计划。</p>
        </div>
      </div>

      <div className="content-grid">
        <div className="section-grid">
          {sections.map((section) => (
            <article
              className="card section-card"
              key={section.id}
              style={{ '--section-color': section.color } as CSSProperties}
            >
              <h3 className="section-card__name">{section.name}</h3>
              <p className="section-card__meta">{section.pending_count} 项待办</p>
              {section.description && <p className="view-description">{section.description}</p>}
              <button
                className="button button--danger"
                onClick={() => {
                  if (
                    window.confirm(
                      `确定删除“${section.name}”吗？其中的任务将移至收集箱，${section.note_count} 篇笔记将移至未归档笔记。`,
                    )
                  )
                    void onDeleteSection(section.id).catch(() => {})
                }}
                type="button"
              >
                删除
              </button>
            </article>
          ))}
        </div>

        <aside className="sections-panel">
          <div className="card card--pad">
            <h3 className="card-title">新建分类</h3>
            <form className="form-grid" onSubmit={handleSubmit}>
              <label className="form-label">
                名称
                <input className="field" onChange={(event) => setName(event.target.value)} value={name} />
              </label>
              <label className="form-label">
                颜色
                <input
                  className="field"
                  onChange={(event) => setColor(event.target.value)}
                  type="color"
                  value={color}
                />
              </label>
              <label className="form-label">
                描述
                <textarea
                  className="textarea"
                  onChange={(event) => setDescription(event.target.value)}
                  value={description}
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <button className="button button--primary" disabled={submitting} type="submit">
                创建分类
              </button>
            </form>
          </div>

          <ObsidianDropzone onImport={onImportObsidianNotes} />
        </aside>
      </div>
    </section>
  )
}
