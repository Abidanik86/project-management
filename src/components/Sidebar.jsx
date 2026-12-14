import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  ListTodo,
  Rows3,
  SquareKanban,
  FolderKanban,
  UsersRound,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Circle,
} from 'lucide-react'
import { useBoard } from '../context/BoardContext'
import { useAuth } from '../context/AuthContext'
import ProjectIcon from './ui/ProjectIcon'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/my-issues', label: 'My Assigned Issues', icon: ListTodo },
  { to: '/issues', label: 'All Issues', icon: Rows3 },
  { to: '/board', label: 'Kanban Board', icon: SquareKanban },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/team', label: 'Team Members', icon: UsersRound },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({
  collapsed,
  onToggle,
  onCreateProject,
  onNavigate,
  variant = 'desktop',
}) {
  const { projects, activeProjectId, setActiveProjectId } = useBoard()
  const { currentUser } = useAuth()
  const location = useLocation()

  // The drawer copy must always be visible, so it drops the responsive
  // `hidden md:flex` classes the desktop rail relies on.
  const isDrawer = variant === 'drawer'

  return (
    <motion.aside
      animate={{ width: collapsed ? 76 : 256 }}
      initial={false}
      transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      className={`relative z-20 shrink-0 border-r border-app-border bg-app-sidebar ${
        isDrawer
          ? 'flex h-full flex-col'
          : 'hidden md:flex md:flex-col'
      }`}
    >
      <div className="flex h-full flex-col">
        {/* Brand */}
        <div className="flex h-16 items-center gap-3 px-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-accent shadow-glow">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none">
              <path
                d="M4 6.5A2.5 2.5 0 0 1 6.5 4h3A2.5 2.5 0 0 1 12 6.5v11A2.5 2.5 0 0 0 9.5 15h-3A2.5 2.5 0 0 0 4 17.5v-11Z"
                fill="currentColor"
                opacity="0.95"
              />
              <path
                d="M20 6.5A2.5 2.5 0 0 0 17.5 4h-3A2.5 2.5 0 0 0 12 6.5v11A2.5 2.5 0 0 1 14.5 15h3A2.5 2.5 0 0 1 20 17.5v-11Z"
                fill="currentColor"
                opacity="0.55"
              />
            </svg>
          </span>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18 }}
                className="font-display text-[15px] font-extrabold tracking-tight text-app-text"
              >
                ProjectFlow
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 pb-2">
          {!collapsed && (
            <p className="mb-2 px-2.5 pt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-app-faint">
              Workspace
            </p>
          )}
          <ul className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = location.pathname.startsWith(item.to)
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    title={collapsed ? item.label : undefined}
                    // The drawer must close on tap even when the link points
                    // at the page you are already on.
                    onClick={() => onNavigate?.()}
                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-brand/12 text-brand'
                        : 'text-app-muted hover:bg-app-elevated hover:text-app-text'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="sidebar-active"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand"
                      />
                    )}
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    <AnimatePresence initial={false}>
                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: 'auto' }}
                          exit={{ opacity: 0, width: 0 }}
                          transition={{ duration: 0.18 }}
                          className="truncate whitespace-nowrap"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </NavLink>
                </li>
              )
            })}
          </ul>

          {/* Project list */}
          <div className="mt-5">
            {!collapsed && (
              <div className="mb-2 flex items-center justify-between px-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-app-faint">
                  Projects
                </p>
                <button
                  type="button"
                  onClick={onCreateProject}
                  title="New project"
                  className="btn-subtle rounded-lg p-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <ul className="space-y-0.5">
              {projects.map((project) => {
                const active = project.id === activeProjectId
                return (
                  <li key={project.id}>
                    <button
                      type="button"
                      onClick={() => setActiveProjectId(project.id)}
                      title={collapsed ? project.name : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                        active
                          ? 'bg-app-elevated text-app-text'
                          : 'text-app-muted hover:bg-app-elevated hover:text-app-text'
                      }`}
                    >
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: `${project.color}22`,
                          color: project.color,
                        }}
                      >
                        <ProjectIcon name={project.icon} className="h-3.5 w-3.5" />
                      </span>
                      <AnimatePresence initial={false}>
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: 'auto' }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.18 }}
                            className="flex min-w-0 flex-1 items-center gap-2"
                          >
                            <span className="truncate">{project.name}</span>
                            {active && (
                              <Circle className="h-1.5 w-1.5 shrink-0 fill-current text-brand" />
                            )}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </nav>

        {/* Footer */}
        <div className="border-t border-app-border p-3">
          <button
            type="button"
            onClick={onToggle}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-app-muted transition-colors hover:bg-app-elevated hover:text-app-text"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-[18px] w-[18px] shrink-0" />
            ) : (
              <PanelLeftClose className="h-[18px] w-[18px] shrink-0" />
            )}
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.18 }}
                  className="whitespace-nowrap"
                >
                  Collapse
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          {!collapsed && currentUser && (
            <div className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] text-app-faint">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="truncate">Signed in as {currentUser.username}</span>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  )
}
