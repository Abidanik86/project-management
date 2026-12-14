import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sun,
  Moon,
  Palette,
  Database,
  ShieldCheck,
  RotateCcw,
  User,
} from 'lucide-react'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useUI } from '../context/UIContext'
import { useBoard } from '../context/BoardContext'

function Row({ icon: Icon, title, description, children }) {
  return (
    <div className="flex flex-wrap items-center gap-4 border-b border-app-border px-5 py-4 last:border-0">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-app-elevated text-app-muted">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-app-text">{title}</p>
        <p className="text-xs leading-relaxed text-app-muted">{description}</p>
      </div>
      {children}
    </div>
  )
}

export default function Settings() {
  const { theme, setTheme } = useTheme()
  const { currentUser, isAdmin } = useAuth()
  const { resetWorkspace } = useBoard()
  const { openProfile } = useUI()
  const { success } = useToast()
  const navigate = useNavigate()
  const [confirmReset, setConfirmReset] = useState(false)

  const handleReset = async () => {
    setConfirmReset(false)
    resetWorkspace()
    success('Workspace cleared — all projects and issues removed')
    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-app-text">
          Settings
        </h1>
        <p className="mt-1 text-sm text-app-muted">
          Appearance, account and workspace preferences.
        </p>
      </header>

      <section className="surface-card overflow-hidden">
        <div className="border-b border-app-border px-5 py-4">
          <h2 className="font-display text-sm font-bold tracking-tight text-app-text">
            Appearance
          </h2>
          <p className="text-xs text-app-muted">
            Choose how ProjectFlow looks on this device.
          </p>
        </div>

        <Row
          icon={Palette}
          title="Colour theme"
          description="Dark is the default. Light mode keeps the same layout with a softer palette."
        >
          <div className="flex gap-1.5 rounded-xl border border-app-border bg-app-elevated p-1">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                theme === 'light'
                  ? 'bg-app-surface text-app-text shadow-soft'
                  : 'text-app-muted hover:text-app-text'
              }`}
            >
              <Sun className="h-3.5 w-3.5" /> Light
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                theme === 'dark'
                  ? 'bg-app-surface text-app-text shadow-soft'
                  : 'text-app-muted hover:text-app-text'
              }`}
            >
              <Moon className="h-3.5 w-3.5" /> Dark
            </button>
          </div>
        </Row>
      </section>

      <section className="surface-card overflow-hidden">
        <div className="border-b border-app-border px-5 py-4">
          <h2 className="font-display text-sm font-bold tracking-tight text-app-text">
            Account
          </h2>
          <p className="text-xs text-app-muted">
            Manage your profile, picture and password.
          </p>
        </div>

        <Row
          icon={User}
          title="Your profile"
          description={`Signed in as ${currentUser?.displayName} (@${
            currentUser?.username
          }) with the ${currentUser?.role} role.`}
        >
          <button
            type="button"
            onClick={openProfile}
            className="btn-ghost px-3 py-2 text-xs"
          >
            Edit profile
          </button>
        </Row>

        <Row
          icon={ShieldCheck}
          title="Your role"
          description={
            isAdmin
              ? 'As an admin you can manage members, projects and workspace settings.'
              : 'As a member you can create and work on issues in assigned projects.'
          }
        >
          <span className="chip bg-brand/12 capitalize text-brand">
            {currentUser?.role}
          </span>
        </Row>
      </section>

      <section className="surface-card overflow-hidden">
        <div className="border-b border-app-border px-5 py-4">
          <h2 className="font-display text-sm font-bold tracking-tight text-app-text">
            Data
          </h2>
          <p className="text-xs text-app-muted">
            ProjectFlow stores everything locally in your browser.
          </p>
        </div>

        <Row
          icon={Database}
          title="Local storage"
          description="Issues, comments and activity are persisted in localStorage. Images live in IndexedDB so large files stay out of the way."
        >
          <span className="chip bg-app-elevated text-app-muted">On device</span>
        </Row>

        {isAdmin && (
          <Row
            icon={RotateCcw}
            title="Clear workspace data"
            description="Remove every project, issue, comment and activity entry. Your account and team members are kept."
          >
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-danger px-3 py-2 text-xs"
            >
              Clear
            </button>
          </Row>
        )}
      </section>

      <ConfirmDialog
        open={confirmReset}
        onCancel={() => setConfirmReset(false)}
        onConfirm={handleReset}
        title="Clear the workspace?"
        message="All projects, issues, comments and activity will be permanently removed. Your account and team members are kept."
        confirmLabel="Clear workspace"
      />
    </div>
  )
}
