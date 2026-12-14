import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Camera,
  KeyRound,
  LogOut,
  User,
  Mail,
  ShieldCheck,
  Check,
  X,
} from 'lucide-react'
import Modal from './ui/Modal'
import Avatar from './ui/Avatar'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { storeImageFile, deleteBlob } from '../utils/imageDb'
import { MAX_AVATAR_BYTES, ACCEPTED_IMAGE_TYPES } from '../utils/constants'
import { formatBytes } from '../utils/format'

export default function ProfileModal({ open, onClose }) {
  const { currentUser, users, updateProfile, changePassword, logout } = useAuth()
  const { error, success } = useToast()
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const [displayName, setDisplayName] = useState('')
  const [title, setTitle] = useState('')
  const [email, setEmail] = useState('')
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [pendingAvatar, setPendingAvatar] = useState(null)
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwErrors, setPwErrors] = useState({})
  const [savingPw, setSavingPw] = useState(false)

  const record = users.find((u) => u.id === currentUser?.id)

  useEffect(() => {
    if (open && record) {
      setDisplayName(record.displayName || '')
      setTitle(record.title || '')
      setEmail(record.email || '')
      setAvatarPreview(null)
      setPendingAvatar(null)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPwErrors({})
    }
  }, [open, record])

  const handleAvatarFile = async (event) => {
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

    try {
      const stored = await storeImageFile(file, 'avatar')
      setPendingAvatar(stored)
      setAvatarPreview(URL.createObjectURL(file))
    } catch {
      error('Could not read that image.')
    }
  }

  const saveProfile = async () => {
    if (!displayName.trim()) {
      error('Display name cannot be empty.')
      return
    }
    setSavingProfile(true)
    await new Promise((resolve) => setTimeout(resolve, 350))

    let avatarId = record?.avatarId || null
    if (pendingAvatar) {
      if (record?.avatarId) await deleteBlob(record.avatarId)
      avatarId = pendingAvatar.id
    }

    updateProfile(currentUser.id, {
      displayName: displayName.trim(),
      title: title.trim(),
      email: email.trim(),
      avatarId,
    })
    setSavingProfile(false)
    setPendingAvatar(null)
    setAvatarPreview(null)
    success('Profile updated')
  }

  const savePassword = async () => {
    const errors = {}
    if (!currentPassword) errors.current = 'Enter your current password.'
    if (!newPassword) errors.new = 'Enter a new password.'
    else if (newPassword.length < 4) errors.new = 'Use at least 4 characters.'
    if (newPassword !== confirmPassword) errors.confirm = 'Passwords do not match.'
    setPwErrors(errors)
    if (Object.keys(errors).length) return

    setSavingPw(true)
    const result = changePassword(currentUser.id, currentPassword, newPassword)
    setSavingPw(false)
    if (!result.ok) {
      setPwErrors({ current: result.error })
      return
    }
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    success('Password changed')
  }

  const handleLogout = () => {
    logout()
    onClose()
    navigate('/login', { replace: true })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="My profile"
      description="Update how you appear to the rest of the team."
      size="lg"
      footer={
        <>
          <button type="button" onClick={handleLogout} className="btn-danger mr-auto">
            <LogOut className="h-4 w-4" /> Log out
          </button>
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button
            type="button"
            onClick={saveProfile}
            disabled={savingProfile}
            className="btn-primary"
          >
            {savingProfile ? 'Saving…' : 'Save profile'}
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="relative">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Preview"
                className="h-20 w-20 rounded-full object-cover ring-4 ring-brand/25"
              />
            ) : (
              <Avatar
                name={displayName || currentUser?.displayName}
                src={record?.avatarId}
                size="xl"
                ring={false}
                className="ring-4 ring-brand/25"
              />
            )}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-0.5 -right-0.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-app-surface bg-brand text-white shadow-soft transition hover:brightness-110"
              aria-label="Change profile picture"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleAvatarFile}
            />
          </div>

          <div className="min-w-0">
            <p className="font-display text-base font-bold text-app-text">
              {displayName || currentUser?.displayName}
            </p>
            <p className="text-xs capitalize text-app-muted">
              {currentUser?.role} · @{currentUser?.username}
            </p>
            <p className="mt-1.5 text-[11px] text-app-faint">
              PNG, JPG, GIF, WEBP or SVG up to {formatBytes(MAX_AVATAR_BYTES)}
            </p>
            {pendingAvatar && (
              <button
                type="button"
                onClick={() => {
                  setPendingAvatar(null)
                  setAvatarPreview(null)
                }}
                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500"
              >
                <X className="h-3 w-3" /> Discard new image
              </button>
            )}
          </div>
        </div>

        {/* Identity */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-name" className="field-label">
              Display name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-app-faint" />
              <input
                id="pf-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="field pl-10"
              />
            </div>
          </div>
          <div>
            <label htmlFor="pf-title" className="field-label">
              Job title
            </label>
            <input
              id="pf-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Frontend Engineer"
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="pf-email" className="field-label">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-app-faint" />
              <input
                id="pf-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="field pl-10"
              />
            </div>
          </div>
        </div>

        {/* Password */}
        <div className="rounded-2xl border border-app-border bg-app-elevated/50 p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-app-text">
            <KeyRound className="h-4 w-4 text-brand" /> Change password
          </h3>
          <p className="mt-1 text-xs text-app-muted">
            Your current password is required to confirm the change.
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value)
                  setPwErrors((p) => ({ ...p, current: undefined }))
                }}
                placeholder="Current password"
                className="field text-xs"
              />
              {pwErrors.current && (
                <p className="mt-1 text-[11px] font-medium text-rose-500">
                  {pwErrors.current}
                </p>
              )}
            </div>
            <div>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value)
                  setPwErrors((p) => ({ ...p, new: undefined }))
                }}
                placeholder="New password"
                className="field text-xs"
              />
              {pwErrors.new && (
                <p className="mt-1 text-[11px] font-medium text-rose-500">{pwErrors.new}</p>
              )}
            </div>
            <div>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  setPwErrors((p) => ({ ...p, confirm: undefined }))
                }}
                placeholder="Confirm password"
                className="field text-xs"
              />
              {pwErrors.confirm && (
                <p className="mt-1 text-[11px] font-medium text-rose-500">
                  {pwErrors.confirm}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={savePassword}
            disabled={savingPw}
            className="btn-primary mt-3 px-3 py-2 text-xs"
          >
            {savingPw ? 'Updating…' : 'Update password'}
          </button>
        </div>

        {/* Account summary */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-app-border pt-4 text-[11px] text-app-faint">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" /> Role:{' '}
            <b className="capitalize text-app-muted">{currentUser?.role}</b>
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5" /> Member since{' '}
            <b className="text-app-muted">
              {record ? new Date(record.createdAt).toLocaleDateString() : '—'}
            </b>
          </span>
        </div>
      </div>
    </Modal>
  )
}
