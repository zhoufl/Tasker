import { Dialog } from './Dialog'
import type { Section } from '../features/sections/types'
import type { TaskInput } from '../features/tasks/types'
import { TaskForm } from './TaskForm'

type QuickAddModalProps = {
  sections: Section[]
  onClose: () => void
  onCreateTask: (input: TaskInput) => Promise<void>
}

export function QuickAddModal({ sections, onClose, onCreateTask }: QuickAddModalProps) {
  async function handleSubmit(input: TaskInput) {
    await onCreateTask(input)
    onClose()
  }

  return (
    <Dialog label="快速添加任务" onClose={onClose}>
      <div className="modal-header">
        <div>
          <h2 className="modal-title">快速添加</h2>
        </div>
        <button className="button" onClick={onClose} type="button">
          关闭
        </button>
      </div>
      <TaskForm compact sections={sections} submitLabel="添加任务" onSubmit={handleSubmit} />
    </Dialog>
  )
}
