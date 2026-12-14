import { useEffect, useRef, useState } from 'react'
import { Image as ImageIcon, X, Upload, Paperclip } from 'lucide-react'
import Modal from './ui/Modal'
import { PriorityBadge } from './ui/Badges'
import { PRIORITIES, STATUSES, MAX_ATTACHMENT_BYTES, ACCEPTED_IMAGE_TYPES } from '../utils/constants'
import { useBoard } from '../context/BoardContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { storeImageFile } from '../utils/imageDb'
import { formatBytes } from '../utils/format'

export default function CreateIssueModal({ open, onClose, initialStatus = 'todo' }) {
  const { projects, activeProjectId, createIssue } = useBoard()
  const { users } = useAuth()
  const { error, success } = useToast()
  const fileRef = useRef(null)

  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: initialStatus,
    assigneeId: '',
    projectId: activeProjectId || '',
  })
  const [attachments, setAttachments] = useState([])
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setForm({
        title: '',
        description: '',
        priority: 'medium',
        status: initialStatus,
        assigneeId: '',
        projectId: activeProjectId || projects[0]?.id || '',
      })
      setAttachments([])
      setErrors({})
    }
  }, [open, activeProjectId, projects, initialStatus])

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    for (const file of files) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        error(`${file.name} is not a supported image type.`)
        continue
      }
      if (file.size > MAX_ATTACHMENT_BYTES) {
        error(`${file.name} is larger than ${formatBytes(MAX_ATTACHMENT_BYTES)}.`)
        continue
      }
      try {
        const stored = await storeImageFile(file, 'att')
        setAttachments((prev) => [...prev, stored])
      } catch {
        error('Could not store that image.')
      }
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.title.trim()) nextErrors.title = 'A title is required.'
    if (form.description.length > 2000) nextErrors.description = 'Keep it under 2000 characters.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 320))
    createIssue({
      ...form,
      projectId: form.projectId || activeProjectId,
      assigneeId: form.assigneeId || null,
    })
    setSaving(false)
    success('Issue created', { title: form.title.trim() })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create a new issue"
      description="Capture the work so the team can pick it up."
      size="lg"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button
            type="submit"
            form="create-issue-form"
            disabled={saving}
            className="btn-primary"
          >
            {saving ? 'Creating…' : 'Create issue'}
          </button>
        </>
      }
    >
      <form id="create-issue-form" onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="issue-title" className="field-label">
            Title
          </label>
          <input
            id="issue-title"
            value={form.title}
            onChange={(e) => setField('title', e.target.value)}
            placeholder="What needs to be done?"
            className="field"
          />
          {errors.title && (
            <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.title}</p>
          )}
        </div>

        <div>
          <label htmlFor="issue-description" className="field-label">
            Description
          </label>
          <textarea
            id="issue-description"
            rows={4}
            value={form.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="Add context, acceptance criteria or links…"
            className="field resize-none"
          />
          <div className="mt-1 flex justify-between text-[11px] text-app-faint">
            <span>{errors.description ? <b className="text-rose-500">{errors.description}</b> : 'Markdown supported'}</span>
            <span className="tabular-nums">{form.description.length}/2000</span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="issue-project" className="field-label">
              Project
            </label>
            <select
              id="issue-project"
              value={form.projectId}
              onChange={(e) => setField('projectId', e.target.value)}
              className="field"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="issue-assignee" className="field-label">
              Assignee
            </label>
            <select
              id="issue-assignee"
              value={form.assigneeId}
              onChange={(e) => setField('assigneeId', e.target.value)}
              className="field"
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.displayName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="field-label">Priority</span>
            <div className="flex flex-wrap gap-1.5">
              {PRIORITIES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setField('priority', p.id)}
                  className={`transition ${
                    form.priority === p.id ? 'scale-105' : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  <PriorityBadge priority={p.id} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="issue-status" className="field-label">
              Status
            </label>
            <select
              id="issue-status"
              value={form.status}
              onChange={(e) => setField('status', e.target.value)}
              className="field"
            >
              {STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className="field-label">Attachments</span>
          <div className="flex flex-wrap items-center gap-2">
            {attachments.map((a) => (
              <span
                key={a.id}
                className="inline-flex items-center gap-2 rounded-xl border border-app-border bg-app-elevated px-2.5 py-1.5 text-xs text-app-muted"
              >
                <Paperclip className="h-3.5 w-3.5" />
                <span className="max-w-[10rem] truncate">{a.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    setAttachments((prev) => prev.filter((x) => x.id !== a.id))
                  }
                  className="btn-subtle rounded-md p-0.5"
                  aria-label={`Remove ${a.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn-ghost border-dashed px-3 py-2 text-xs"
            >
              <Upload className="h-3.5 w-3.5" /> Add image
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleFiles}
            />
          </div>
          <p className="mt-1.5 flex items-center gap-1 text-[11px] text-app-faint">
            <ImageIcon className="h-3 w-3" />
            PNG, JPG, GIF, WEBP or SVG up to {formatBytes(MAX_ATTACHMENT_BYTES)}
          </p>
        </div>
      </form>
    </Modal>
  )
}
