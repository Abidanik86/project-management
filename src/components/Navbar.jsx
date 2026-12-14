import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Bell,
  Sun,
  Moon,
  Plus,
  ChevronDown,
  LogOut,
  User,
  Settings,
  Menu,
  Command,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useBoard } from '../context/BoardContext'
import Avatar from './ui/Avatar'
import Dropdown from './ui/Dropdown'
import ProjectIcon from './ui/ProjectIcon'
import { formatRelativeTime } from '../utils/format'

export default function Navbar({
  onOpenCommand,
  onCreateIssue,
  onToggleMobileNav,
  onOpenProfile,
  onOpenNotifications,
}) {
  const { theme, toggleTheme } = useTheme()
  const { currentUser, logout } = useAuth()
  const { projects, activeProjectId, setActiveProjectId, myNotifications } = useBoard()
  const navigate = useNavigate()
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef(null)

  const unread = myNotifications.filter((n) => !n.read).length

  useEffect(() => {
    if (!notifOpen) return undefined
    const onPointer = (event) => {
      if (!notifRef.current?.contains(event.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    return () => document.removeEventListener('mousedown', onPointer)
  }, [notifOpen])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="glass flex h-14 items-center gap-2 rounded-2xl px-2.5 shadow-soft sm:px-3">
        <button
          type="button"
          onClick={onToggleMobileNav}
          className="btn-subtle rounded-xl p-2 md:hidden"
          aria-label="Toggle navigation"
        >
          <Menu className="h-[18px] w-[18px]" />
        </button>

        {/* Project switcher */}
        <Dropdown
          width="w-72"
          trigger={
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-semibold text-app-text transition hover:bg-app-elevated"
            >
              <span
                className="flex h-6 w-6 items-center justify-center rounded-lg"
                style={{
                  backgroundColor: `${
                    projects.find((p) => p.id === activeProjectId)?.color || '#8B5CF6'
                  }22`,
                  color:
                    projects.find((p) => p.id === activeProjectId)?.color || '#8B5CF6',
                }}
              >
                <ProjectIcon
                  name={projects.find((p) => p.id === activeProjectId)?.icon}
                  className="h-3.5 w-3.5"
                />
              </span>
              <span className="hidden max-w-[9rem] truncate sm:inline">
                {projects.find((p) => p.id === activeProjectId)?.name || 'ProjectFlow'}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-app-faint" />
            </button>
          }
        >
          {({ close }) => (
            <div className="max-h-80 overflow-y-auto">
              <p className="px-2.5 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-app-faint">
                Switch project
              </p>
              {projects.length === 0 && (
                <p className="px-2.5 pb-2 pt-1 text-xs leading-relaxed text-app-faint">
                  No projects yet.
                </p>
              )}
              {projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    setActiveProjectId(project.id)
                    close()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm text-app-text transition hover:bg-app-elevated"
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: `${project.color}22`,
                      color: project.color,
                    }}
                  >
                    <ProjectIcon name={project.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{project.name}</span>
                    <span className="block truncate text-[11px] text-app-faint">
                      {project.key}
                    </span>
                  </span>
                  {project.id === activeProjectId && (
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                  )}
                </button>
              ))}
              <div className="my-1 border-t border-app-border" />
              <Link
                to="/projects"
                onClick={close}
                className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-app-muted transition hover:bg-app-elevated hover:text-app-text"
              >
                <Settings className="h-4 w-4" /> Manage projects
              </Link>
            </div>
          )}
        </Dropdown>

        {/* Search */}
        <button
          type="button"
          onClick={onOpenCommand}
          className="group ml-1 flex flex-1 items-center gap-2 rounded-xl border border-app-border bg-app-elevated/70 px-3 py-2 text-left text-sm text-app-faint transition hover:border-app-border hover:bg-app-elevated sm:max-w-xs"
        >
          <Search className="h-4 w-4 shrink-0" />
          <span className="hidden flex-1 truncate sm:inline">Search issues, projects…</span>
          <kbd className="hidden items-center gap-0.5 rounded-md border border-app-border bg-app-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold sm:inline-flex">
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        </button>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={onCreateIssue}
            className="btn-primary px-3 py-2 text-[13px]"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New issue</span>
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v)
                onOpenNotifications?.()
              }}
              className="btn-subtle relative rounded-xl p-2.5"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              <AnimatePresence>
                {unread > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white"
                  >
                    {unread > 9 ? '9+' : unread}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-2xl border border-app-border bg-app-surface shadow-elevated"
                >
                  <p className="border-b border-app-border px-4 py-3 text-sm font-bold text-app-text">
                    Notifications
                  </p>
                  <div className="max-h-80 overflow-y-auto">
                    {myNotifications.length === 0 && (
                      <p className="px-4 py-8 text-center text-sm text-app-faint">
                        You are all caught up.
                      </p>
                    )}
                    {myNotifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        className={`border-b border-app-border/60 px-4 py-3 text-left last:border-0 ${
                          n.read ? 'opacity-60' : ''
                        }`}
                      >
                        <p className="text-[13px] font-semibold text-app-text">{n.title}</p>
                        <p className="mt-0.5 text-xs text-app-muted">{n.body}</p>
                        <p className="mt-1 text-[10px] text-app-faint">
                          {formatRelativeTime(n.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="btn-subtle rounded-xl p-2.5"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, rotate: -60, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 60, scale: 0.7 }}
                transition={{ duration: 0.22 }}
                className="block"
              >
                {theme === 'dark' ? (
                  <Sun className="h-[18px] w-[18px]" />
                ) : (
                  <Moon className="h-[18px] w-[18px]" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>

          {/* Profile pill */}
          <Dropdown
            width="w-64"
            trigger={
              <button
                type="button"
                className="flex items-center gap-2 rounded-xl px-1.5 py-1 transition hover:bg-app-elevated"
              >
                <Avatar name={currentUser?.displayName} src={currentUser?.avatarId} size="sm" />
                <span className="hidden max-w-[7rem] truncate text-sm font-semibold text-app-text lg:inline">
                  {currentUser?.displayName}
                </span>
                <ChevronDown className="hidden h-3.5 w-3.5 text-app-faint lg:block" />
              </button>
            }
          >
            {({ close }) => (
              <div>
                <div className="flex items-center gap-3 px-2.5 py-2.5">
                  <Avatar name={currentUser?.displayName} src={currentUser?.avatarId} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-app-text">
                      {currentUser?.displayName}
                    </p>
                    <p className="truncate text-[11px] text-app-muted">
                      <span className="capitalize">{currentUser?.role}</span>
                      {currentUser?.title
                        ? ` · ${currentUser.title}`
                        : ` · @${currentUser?.username}`}
                    </p>
                  </div>
                </div>
                <div className="my-1 border-t border-app-border" />
                <button
                  type="button"
                  onClick={() => {
                    close()
                    onOpenProfile?.()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-app-text transition hover:bg-app-elevated"
                >
                  <User className="h-4 w-4 text-app-muted" /> My profile
                </button>
                <Link
                  to="/settings"
                  onClick={close}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-app-text transition hover:bg-app-elevated"
                >
                  <Settings className="h-4 w-4 text-app-muted" /> Settings
                </Link>
                <div className="my-1 border-t border-app-border" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-rose-500 transition hover:bg-rose-500/10"
                >
                  <LogOut className="h-4 w-4" /> Log out
                </button>
              </div>
            )}
          </Dropdown>
        </div>
      </div>
    </header>
  )
}
