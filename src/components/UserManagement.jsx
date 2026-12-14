import { useState } from 'react'
import { motion } from 'framer-motion'
import { UserPlus, Pencil, Trash2, ShieldCheck, Search, Camera } from 'lucide-react'
import Avatar from './ui/Avatar'
import Modal from './ui/Modal'
import ConfirmDialog from './ui/ConfirmDialog'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { storeImageFile, deleteBlob } from '../utils/imageDb'
import { ROLES, MAX_AVATAR_BYTES, ACCEPTED_IMAGE_TYPES } from '../utils/constants'
import { formatBytes } from '../utils/format'

const EMPTY = {
  username: '',
  displayName: '',
  password: '',
  role: 'member',
  email: '',
  title: '',
  avatarId: null,
}

export default function UserManagement({ compact = false }) {
  const { users, currentUser, isAdmin, addUser, updateProfile, removeUser } =
    useAuth()
  const { error, success } = useToast()

  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [pendingAvatar, setPendingAvatar] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [saving, setSaving] = useState(false)

  const filtered = users.filter((u) =>
    `${u.displayName} ${u.username} ${u.email || ''}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  )

  const openCreate = () => {
    setForm(EMPTY)
    setErrors({})
    setAvatarPreview(null)
    setPendingAvatar(null)
    setCreating(true)
  }

  const openEdit = (user) => {
    setForm({
      username: user.username,
      displayName: user.displayName,
      password: user.password,
      role: user.role,
      email: user.email || '',
      title: user.title || '',
      avatarId: user.avatarId || null,
    })
    setErrors({})
    setAvatarPreview(null)
    setPendingAvatar(null)
    setEditing(user)
  }

  const handleAvatar = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      error('Please choose a PNG, JPG, GIF, WEBP or SVG image.')
      return
    }
    if (file.size > MAX_AVATAR_BYTES) {
      error(`Image must be smaller than ${formatBytes(MAX_AVATAR_BYTES)}.`)
      return
    }
    const stored = await storeImageFile(file, 'avatar')
    setPendingAvatar(stored)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const validate = () => {
    const next = {}
    if (!form.username.trim()) next.username = 'Username is required.'
    else if (!/^[a-z0-9._-]+$/i.test(form.username.trim()))
      next.username = 'Use letters, numbers, dot, dash or underscore.'
    else if (
      !editing &&
      users.some(
        (u) => u.username.toLowerCase() === form.username.trim().toLowerCase(),
      )
    )
      next.username = 'That username already exists.'

    if (!form.displayName.trim()) next.displayName = 'Display name is required.'
    if (!form.password || form.password.length < 4)
      next.password = 'Password must be at least 4 characters.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const save = async () => {
    if (!validate()) return
    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 300))

    let avatarId = form.avatarId || null
    if (pendingAvatar) {
      if (form.avatarId) await deleteBlob(form.avatarId)
      avatarId = pendingAvatar.id
    }

    const payload = {
      username: form.username.trim(),
      displayName: form.displayName.trim(),
      password: form.password,
      role: form.role,
      email: form.email.trim(),
      title: form.title.trim(),
      avatarId,
    }

    if (editing) {
      updateProfile(editing.id, payload)
      success('Member updated')
    } else {
      addUser(payload)
      success('Member added')
    }

    setSaving(false)
    setCreating(false)
    setEditing(null)
    setPendingAvatar(null)
    setAvatarPreview(null)
  }

  const confirmRemove = async () => {
    await removeUser(confirmDelete.id)
    setConfirmDelete(null)
    success('Member removed')
  }

  const modalOpen = creating || Boolean(editing)

  return (
    <section className="surface-card overflow-hidden">
      <header className="flex flex-wrap items-center gap-3 border-b border-app-border px-5 py-4">
        <div>
          <h2 className="font-display text-sm font-bold tracking-tight text-app-text">
            Team members
          </h2>
          <p className="text-xs text-app-muted">
            {users.length} member{users.length === 1 ? '' : 's'} in this workspace
          </p>
        </div>

        <div className="relative ml-auto w-full sm:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-app-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search members…"
            className="field h-9 py-0 pl-9 text-xs"
          />
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="btn-primary px-3 py-2 text-xs"
          >
            <UserPlus className="h-3.5 w-3.5" /> Add member
          </button>
        )}
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[42rem] text-left">
          <thead>
            <tr className="border-b border-app-border text-[10px] uppercase tracking-wider text-app-faint">
              <th className="px-5 py-2.5 font-semibold">Member</th>
              <th className="px-3 py-2.5 font-semibold">Username</th>
              <th className="px-3 py-2.5 font-semibold">Role</th>
              <th className="px-3 py-2.5 font-semibold">Title</th>
              {!compact && (
                <th className="px-3 py-2.5 font-semibold">Joined</th>
              )}
              {isAdmin && (
                <th className="px-5 py-2.5 text-right font-semibold">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {filtered.map((user, index) => (
              <motion.tr
                key={user.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.3) }}
                className="border-b border-app-border/60 transition-colors last:border-0 hover:bg-app-elevated/50"
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      name={user.displayName}
                      src={user.avatarId}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-app-text">
                        {user.displayName}
                        {user.id === currentUser?.id && (
                          <span className="ml-1.5 text-[10px] font-medium text-brand">
                            (you)
                          </span>
                        )}
                      </p>
                      <p className="truncate text-[11px] text-app-faint">
                        {user.email || '—'}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 font-mono text-xs text-app-muted">
                  @{user.username}
                </td>
                <td className="px-3 py-3">
                  <span
                    className={`chip ${
                      user.role === 'admin'
                        ? 'bg-brand/12 text-brand'
                        : 'bg-app-elevated text-app-muted'
                    }`}
                  >
                    {user.role === 'admin' && <ShieldCheck className="h-3 w-3" />}
                    {user.role}
                  </span>
                </td>
                <td className="px-3 py-3 text-xs text-app-muted">{user.title || '—'}</td>
                {!compact && (
                  <td className="px-3 py-3 text-xs text-app-faint">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                )}
                {isAdmin && (
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(user)}
                        className="btn-subtle rounded-lg p-1.5"
                        aria-label={`Edit ${user.displayName}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(user)}
                        disabled={user.id === currentUser?.id}
                        className="btn-subtle rounded-lg p-1.5 text-rose-500 disabled:opacity-30"
                        aria-label={`Delete ${user.displayName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                )}
              </motion.tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-app-faint">
            No members match “{query}”.
          </p>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => {
          setCreating(false)
          setEditing(null)
        }}
        title={editing ? 'Edit team member' : 'Add a team member'}
        description={
          editing
            ? 'Update the account details for this member.'
            : 'They can sign in immediately with the password you set.'
        }
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setCreating(false)
                setEditing(null)
              }}
              className="btn-ghost"
            >
              Cancel
            </button>
            <button type="button" onClick={save} disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add member'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Preview"
                className="h-16 w-16 rounded-full object-cover ring-4 ring-brand/25"
              />
            ) : (
              <Avatar
                name={form.displayName || form.username}
                src={form.avatarId}
                size="lg"
                ring={false}
                className="ring-4 ring-brand/25"
              />
            )}
            <label className="btn-ghost cursor-pointer px-3 py-2 text-xs">
              <Camera className="h-3.5 w-3.5" /> Upload picture
              <input type="file" accept="image/*" hidden onChange={handleAvatar} />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tm-username" className="field-label">
                Username
              </label>
              <input
                id="tm-username"
                value={form.username}
                onChange={(e) =>
                  setForm((f) => ({ ...f, username: e.target.value }))
                }
                className="field"
              />
              {errors.username && (
                <p className="mt-1 text-[11px] font-medium text-rose-500">
                  {errors.username}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="tm-display" className="field-label">
                Display name
              </label>
              <input
                id="tm-display"
                value={form.displayName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, displayName: e.target.value }))
                }
                className="field"
              />
              {errors.displayName && (
                <p className="mt-1 text-[11px] font-medium text-rose-500">
                  {errors.displayName}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="tm-password" className="field-label">
                Password
              </label>
              <input
                id="tm-password"
                type="text"
                value={form.password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, password: e.target.value }))
                }
                className="field"
              />
              {errors.password && (
                <p className="mt-1 text-[11px] font-medium text-rose-500">
                  {errors.password}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="tm-role" className="field-label">
                Role
              </label>
              <select
                id="tm-role"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                className="field"
              >
                {ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tm-email" className="field-label">
                Email
              </label>
              <input
                id="tm-email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="tm-title" className="field-label">
                Job title
              </label>
              <input
                id="tm-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="field"
              />
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={confirmRemove}
        title="Remove this member?"
        message={`${
          confirmDelete?.displayName || 'This member'
        } will lose access to the workspace.`}
        confirmLabel="Remove member"
      />
    </section>
  )
}
