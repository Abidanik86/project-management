import { useEffect, useState } from 'react'
import Modal from './ui/Modal'
import ProjectIcon from './ui/ProjectIcon'
import { PROJECT_COLORS, PROJECT_ICONS } from '../utils/constants'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const EMPTY = {
  name: '',
  key: '',
  description: '',
  color: PROJECT_COLORS[0],
  icon: PROJECT_ICONS[0],
  ownerId: '',
}

export default function ProjectModal({ open, onClose, onSubmit, project }) {
  const { users, currentUser } = useAuth()
  const { success } = useToast()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // Sync the form whenever the modal opens or the target project changes.
  useEffect(() => {
    if (!open) return
    if (project) {
      setForm({
        name: project.name,
        key: project.key,
        description: project.description || '',
        color: project.color,
        icon: project.icon,
        ownerId: project.ownerId || currentUser?.id || '',
      })
    } else {
      setForm({ ...EMPTY, ownerId: currentUser?.id || '' })
    }
    setErrors({})
  }, [open, project, currentUser])

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const handleName = (value) => {
    setForm((f) => ({
      ...f,
      name: value,
      key: project
        ? f.key
        : value
            .replace(/[^a-z0-9]/gi, '')
            .slice(0, 4)
            .toUpperCase(),
    }))
    setErrors((e) => ({ ...e, name: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Give the project a name.'
    if (!form.key.trim()) next.key = 'A short key is required.'
    else if (!/^[A-Za-z0-9]{2,5}$/.test(form.key.trim()))
      next.key = 'Use 2–5 letters or numbers.'
    setErrors(next)
    if (Object.keys(next).length) return

    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 300))
    await onSubmit({
      ...form,
      name: form.name.trim(),
      key: form.key.trim().toUpperCase(),
      description: form.description.trim(),
      ownerId: form.ownerId || currentUser?.id,
    })
    setSaving(false)
    success(project ? 'Project updated' : 'Project created')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? 'Edit project' : 'Create a project'}
      description={
        project
          ? 'Adjust the details of this workspace.'
          : 'Every project gets its own board, issues and activity feed.'
      }
      size="md"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button
            type="submit"
            form="project-form"
            disabled={saving}
            className="btn-primary"
          >
            {saving ? 'Saving…' : project ? 'Save changes' : 'Create project'}
          </button>
        </>
      }
    >
      <form id="project-form" onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <div>
            <label htmlFor="pr-name" className="field-label">
              Project name
            </label>
            <input
              id="pr-name"
              value={form.name}
              onChange={(e) => handleName(e.target.value)}
              placeholder="ProjectFlow Web"
              className="field"
            />
            {errors.name && (
              <p className="mt-1 text-[11px] font-medium text-rose-500">
                {errors.name}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="pr-key" className="field-label">
              Key
            </label>
            <input
              id="pr-key"
              value={form.key}
              onChange={(e) => setField('key', e.target.value.toUpperCase())}
              placeholder="PFW"
              className="field font-mono"
            />
            {errors.key && (
              <p className="mt-1 text-[11px] font-medium text-rose-500">{errors.key}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="pr-desc" className="field-label">
            Description
          </label>
          <textarea
            id="pr-desc"
            rows={3}
            value={form.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="What is this project about?"
            className="field resize-none"
          />
        </div>

        <div>
          <span className="field-label">Colour</span>
          <div className="flex flex-wrap gap-2">
            {PROJECT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setField('color', color)}
                aria-label={`Colour ${color}`}
                className={`h-8 w-8 rounded-xl transition-all ${
                  form.color === color
                    ? 'scale-110 ring-2 ring-app-text/60 ring-offset-2 ring-offset-app-surface'
                    : 'hover:scale-105'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div>
          <span className="field-label">Icon</span>
          <div className="flex flex-wrap gap-2">
            {PROJECT_ICONS.map((icon) => (
              <button
                key={icon}
                type="button"
                onClick={() => setField('icon', icon)}
                aria-label={icon}
                className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
                  form.icon === icon
                    ? 'border-brand/50 bg-brand/12 text-brand'
                    : 'border-app-border bg-app-elevated text-app-muted hover:text-app-text'
                }`}
              >
                <ProjectIcon name={icon} className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="pr-owner" className="field-label">
            Project owner
          </label>
          <select
            id="pr-owner"
            value={form.ownerId}
            onChange={(e) => setField('ownerId', e.target.value)}
            className="field"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.displayName}
              </option>
            ))}
          </select>
        </div>
      </form>
    </Modal>
  )
}
