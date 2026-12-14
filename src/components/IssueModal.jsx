import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Send,
  Trash2,
  Pencil,
  X,
  Paperclip,
  History,
  Clock,
  CalendarDays,
  UserPlus,
  Flag,
  CircleDot,
  ZoomIn,
} from 'lucide-react'
import Modal from './ui/Modal'
import ConfirmDialog from './ui/ConfirmDialog'
import Avatar from './ui/Avatar'
import { PriorityBadge } from './ui/Badges'
import {
  PRIORITIES,
  STATUSES,
  MAX_ATTACHMENT_BYTES,
  ACCEPTED_IMAGE_TYPES,
} from '../utils/constants'
import { useBoard } from '../context/BoardContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { storeImageFile, getImageUrl } from '../utils/imageDb'
import {
  formatBytes,
  formatDateTime,
  formatRelativeTime,
  initials,
  stringToHue,
} from '../utils/format'

function AttachmentPreview({ attachment, onRemove }) {
  const [url, setUrl] = useState(null)
  const [zoom, setZoom] = useState(false)

  useEffect(() => {
    let alive = true
    getImageUrl(attachment.id).then((resolved) => {
      if (alive) setUrl(resolved)
    })
    return () => {
      alive = false
    }
  }, [attachment.id])

  return (
    <>
      <div className="group relative overflow-hidden rounded-xl border border-app-border">
        {url ? (
          <img
            src={url}
            alt={attachment.name}
            className="h-32 w-full cursor-zoom-in object-cover transition duration-300 group-hover:scale-[1.03]"
            onClick={() => setZoom(true)}
          />
        ) : (
          <div className="flex h-32 items-center justify-center bg-app-elevated text-app-faint">
            <Paperclip className="h-5 w-5" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-950/85 to-transparent px-2.5 py-2">
          <span className="truncate text-[10px] font-medium text-white">
            {attachment.name}
          </span>
          <div className="flex gap-1">
            {url && (
              <button
                type="button"
                onClick={() => setZoom(true)}
                className="rounded-md bg-white/15 p-1 text-white transition hover:bg-white/30"
                aria-label="Zoom"
              >
                <ZoomIn className="h-3 w-3" />
              </button>
            )}
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="rounded-md bg-white/15 p-1 text-white transition hover:bg-rose-500/70"
                aria-label={`Remove ${attachment.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>
      {zoom && url && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/85 p-6"
          onClick={() => setZoom(false)}
        >
          <img
            src={url}
            alt={attachment.name}
            className="max-h-full max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </>
  )
}

export default function IssueModal({ issueId, onClose }) {
  const {
    issues,
    projects,
    updateIssue,
    deleteIssue,
    addComment,
    deleteComment,
    issueComments,
    issueActivity,
  } = useBoard()
  const { users } = useAuth()
  const { error, success } = useToast()
  const fileRef = useRef(null)

  const [comment, setComment] = useState('')
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ title: '', description: '' })
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saving, setSaving] = useState(false)

  const issue = issues.find((i) => i.id === issueId)
  const project = projects.find((p) => p.id === issue?.projectId)
  const comments = useMemo(
    () => (issueId ? issueComments(issueId) : []),
    [issueId, issueComments],
  )
  const history = useMemo(
    () => (issueId ? issueActivity(issueId) : []),
    [issueId, issueActivity],
  )

  useEffect(() => {
    if (issue) {
      setDraft({ title: issue.title, description: issue.description || '' })
      setEditing(false)
      setComment('')
    }
  }, [issue])

  if (!issue) return null

  const assignee = users.find((u) => u.id === issue.assigneeId)
  const reporter = users.find((u) => u.id === issue.reporterId)

  const saveEdit = async () => {
    if (!draft.title.trim()) {
      error('A title is required.')
      return
    }
    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 250))
    updateIssue(issue.id, {
      title: draft.title.trim(),
      description: draft.description,
    })
    setSaving(false)
    setEditing(false)
    success('Issue updated')
  }

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    const stored = []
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
        stored.push(await storeImageFile(file, 'att'))
      } catch {
        error('Could not store that image.')
      }
    }
    if (stored.length) {
      updateIssue(issue.id, { attachments: [...(issue.attachments || []), ...stored] })
      success(`${stored.length} attachment${stored.length > 1 ? 's' : ''} added`)
    }
  }

  const submitComment = (event) => {
    event.preventDefault()
    if (!comment.trim()) return
    addComment(issue.id, comment)
    setComment('')
  }

  const confirmDeleteIssue = async () => {
    setConfirmDelete(false)
    await deleteIssue(issue.id)
    success('Issue deleted')
    onClose()
  }

  const statusMeta = STATUSES.find((s) => s.id === issue.status)

  return (
    <>
      <Modal
        open={Boolean(issueId)}
        onClose={onClose}
        size="xl"
        title={
          editing ? (
            <span className="font-mono text-xs font-bold tracking-wider text-app-faint">
              {project?.key}-{issue.key}
            </span>
          ) : null
        }
        footer={
          editing ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditing(false)
                  setDraft({ title: issue.title, description: issue.description || '' })
                }}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button type="button" onClick={saveEdit} disabled={saving} className="btn-primary">
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="btn-danger mr-auto"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
              <button type="button" onClick={() => setEditing(true)} className="btn-ghost">
                <Pencil className="h-4 w-4" /> Edit
              </button>
              <button type="button" onClick={onClose} className="btn-primary">
                Done
              </button>
            </>
          )
        }
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
          {/* ---------------- Left: content ---------------- */}
          <div className="min-w-0">
            {editing ? (
              <div className="space-y-4">
                <div>
                  <label htmlFor="edit-title" className="field-label">
                    Title
                  </label>
                  <input
                    id="edit-title"
                    value={draft.title}
                    onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="edit-description" className="field-label">
                    Description
                  </label>
                  <textarea
                    id="edit-description"
                    rows={7}
                    value={draft.description}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, description: e.target.value }))
                    }
                    className="field resize-none"
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold tracking-wider text-app-faint">
                    {project?.key}-{issue.key}
                  </span>
                  <PriorityBadge priority={issue.priority} size="xs" />
                  <span
                    className="chip px-2 py-0.5 text-[10px]"
                    style={{
                      backgroundColor: `${statusMeta?.color}1f`,
                      color: statusMeta?.color,
                    }}
                  >
                    {statusMeta?.name}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-xl font-bold leading-snug tracking-tight text-app-text sm:text-2xl">
                  {issue.title}
                </h2>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-app-muted">
                  {issue.description || 'No description has been added yet.'}
                </p>
              </>
            )}

            {/* Attachments */}
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-app-muted">
                  <Paperclip className="h-3.5 w-3.5" />
                  Attachments
                  <span className="rounded-full bg-app-elevated px-1.5 py-0.5 text-[10px] tabular-nums">
                    {(issue.attachments || []).length}
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="btn-subtle rounded-lg px-2 py-1 text-xs"
                >
                  Add image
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

              {(issue.attachments || []).length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {issue.attachments.map((a) => (
                    <AttachmentPreview
                      key={a.id}
                      attachment={a}
                      onRemove={() =>
                        updateIssue(issue.id, {
                          attachments: issue.attachments.filter((x) => x.id !== a.id),
                        })
                      }
                    />
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-app-border px-3 py-4 text-center text-xs text-app-faint">
                  No images attached yet
                </p>
              )}
            </div>

            {/* Comments */}
            <div className="mt-6">
              <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-app-muted">
                <Send className="h-3.5 w-3.5" />
                Discussion
                <span className="rounded-full bg-app-elevated px-1.5 py-0.5 text-[10px] tabular-nums">
                  {comments.length}
                </span>
              </h3>

              <form onSubmit={submitComment} className="mb-4 flex items-start gap-2.5">
                <Avatar name="me" size="sm" />
                <div className="flex-1">
                  <textarea
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write a comment…"
                    className="field resize-none text-sm"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                        submitComment(e)
                      }
                    }}
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[10px] text-app-faint">⌘ + Enter to send</span>
                    <button
                      type="submit"
                      disabled={!comment.trim()}
                      className="btn-primary px-3 py-1.5 text-xs"
                    >
                      <Send className="h-3.5 w-3.5" /> Send
                    </button>
                  </div>
                </div>
              </form>

              <div className="space-y-3">
                {comments.map((c) => {
                  const author = users.find((u) => u.id === c.authorId)
                  return (
                    <motion.div
                      key={c.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="group flex gap-3 rounded-xl border border-app-border bg-app-elevated/50 p-3"
                    >
                      <Avatar
                        name={author?.displayName || 'Unknown'}
                        src={author?.avatarId}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-[13px] font-semibold text-app-text">
                            {author?.displayName || 'Unknown'}
                          </span>
                          <span className="text-[10px] text-app-faint">
                            {formatRelativeTime(c.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed text-app-muted">
                          {c.body}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteComment(c.id)}
                        aria-label="Delete comment"
                        className="btn-subtle h-7 w-7 shrink-0 rounded-lg p-0 opacity-0 transition group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </motion.div>
                  )
                })}

                {comments.length === 0 && (
                  <p className="rounded-xl border border-dashed border-app-border px-3 py-5 text-center text-xs text-app-faint">
                    No comments yet — start the conversation.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ---------------- Right: metadata ---------------- */}
          <aside className="space-y-4 lg:border-l lg:border-app-border lg:pl-5">
            {!editing && (
              <>
                <div>
                  <span className="field-label">Status</span>
                  <div className="flex flex-wrap gap-1.5">
                    {STATUSES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => updateIssue(issue.id, { status: s.id })}
                        className={`chip transition ${
                          issue.status === s.id
                            ? 'text-white'
                            : 'text-app-muted hover:bg-app-elevated'
                        }`}
                        style={{
                          backgroundColor:
                            issue.status === s.id ? s.color : `${s.color}18`,
                          color: issue.status === s.id ? '#fff' : s.color,
                        }}
                      >
                        <CircleDot className="h-3 w-3" />
                        {s.short}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="field-label">Priority</span>
                  <div className="flex flex-wrap gap-1.5">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => updateIssue(issue.id, { priority: p.id })}
                        className={`transition ${
                          issue.priority === p.id ? 'scale-105' : 'opacity-60 hover:opacity-100'
                        }`}
                      >
                        <PriorityBadge priority={p.id} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="field-label">Assignee</span>
                  <select
                    value={issue.assigneeId || ''}
                    onChange={(e) =>
                      updateIssue(issue.id, { assigneeId: e.target.value || null })
                    }
                    className="field"
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.displayName}
                      </option>
                    ))}
                  </select>
                  {assignee && (
                    <div className="mt-2 flex items-center gap-2 rounded-xl border border-app-border bg-app-elevated/50 px-2.5 py-2">
                      <Avatar
                        name={assignee.displayName}
                        src={assignee.avatarId}
                        size="xs"
                      />
                      <span className="truncate text-xs font-medium text-app-text">
                        {assignee.displayName}
                      </span>
                    </div>
                  )}
                </div>

                <dl className="space-y-2.5 border-t border-app-border pt-4 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-1.5 text-app-faint">
                      <CalendarDays className="h-3.5 w-3.5" /> Created
                    </dt>
                    <dd className="text-right font-medium text-app-text">
                      {formatDateTime(issue.createdAt)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-1.5 text-app-faint">
                      <Clock className="h-3.5 w-3.5" /> Updated
                    </dt>
                    <dd className="text-right font-medium text-app-text">
                      {formatRelativeTime(issue.updatedAt)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-1.5 text-app-faint">
                      <UserPlus className="h-3.5 w-3.5" /> Reporter
                    </dt>
                    <dd className="text-right font-medium text-app-text">
                      {reporter?.displayName || 'Unknown'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-1.5 text-app-faint">
                      <Flag className="h-3.5 w-3.5" /> Project
                    </dt>
                    <dd className="truncate text-right font-medium text-app-text">
                      {project?.name || '—'}
                    </dd>
                  </div>
                </dl>
              </>
            )}

            {/* Activity history */}
            <div className="border-t border-app-border pt-4">
              <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-app-muted">
                <History className="h-3.5 w-3.5" /> Activity
              </h3>
              <ol className="space-y-3">
                {history.map((entry) => {
                  const actor = users.find((u) => u.id === entry.actorId)
                  const hue = stringToHue(actor?.displayName || 'x')
                  return (
                    <li key={entry.id} className="flex gap-2.5">
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                        style={{
                          backgroundImage: `linear-gradient(135deg, hsl(${hue} 72% 58%), hsl(${
                            (hue + 42) % 360
                          } 68% 46%))`,
                        }}
                      >
                        {initials(actor?.displayName || '?')}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12px] leading-snug text-app-muted">
                          <b className="font-semibold text-app-text">
                            {actor?.displayName || 'Someone'}
                          </b>{' '}
                          {entry.verb}
                        </p>
                        <p className="text-[10px] text-app-faint">
                          {formatRelativeTime(entry.createdAt)}
                        </p>
                      </div>
                    </li>
                  )
                })}
                {history.length === 0 && (
                  <li className="text-[11px] text-app-faint">No activity recorded yet.</li>
                )}
              </ol>
            </div>
          </aside>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={confirmDeleteIssue}
        title="Delete this issue?"
        message={`“${issue.title}” and its discussion will be permanently removed.`}
        confirmLabel="Delete issue"
      />
    </>
  )
}
