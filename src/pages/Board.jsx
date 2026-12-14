import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Plus, Sparkles, SquareKanban } from 'lucide-react'
import KanbanBoard from '../components/KanbanBoard'
import EmptyState from '../components/ui/EmptyState'
import { STATUSES } from '../utils/constants'
import { useBoard } from '../context/BoardContext'
import { useUI } from '../context/UIContext'

export default function Board() {
  const { activeProject, projectIssues, projects } = useBoard()
  const { openCreateIssue, openIssue } = useUI()
  const [mobileStatus, setMobileStatus] = useState('all')

  // Allow the command palette to open a specific issue on this page.
  useEffect(() => {
    const handler = (event) => {
      const id = event.detail
      if (id) openIssue(id)
    }
    window.addEventListener('pf:open-issue', handler)
    return () => window.removeEventListener('pf:open-issue', handler)
  }, [openIssue])

  const visibleIssues = useMemo(() => {
    if (mobileStatus === 'all') return projectIssues
    return projectIssues.filter((i) => i.status === mobileStatus)
  }, [projectIssues, mobileStatus])

  if (!activeProject) {
    const hasProjects = projects.length > 0
    return (
      <div className="surface-card">
        <EmptyState
          icon={SquareKanban}
          title={hasProjects ? 'No project selected' : 'No projects yet'}
          message={
            hasProjects
              ? 'Choose a project to open its Kanban board.'
              : 'Create your first project to start tracking issues on a Kanban board.'
          }
          action={
            <Link to="/projects" className="btn-primary">
              <Plus className="h-4 w-4" />
              {hasProjects ? 'Choose a project' : 'Create a project'}
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Project header */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-wrap items-center gap-4"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: activeProject.color }}
            />
            <span className="font-mono text-[11px] font-bold tracking-wider text-app-faint">
              {activeProject.key}
            </span>
          </div>
          <h1 className="mt-1 truncate font-display text-2xl font-extrabold tracking-tight text-app-text">
            {activeProject.name}
          </h1>
          {activeProject.description && (
            <p className="mt-1 max-w-2xl text-sm text-app-muted">
              {activeProject.description}
            </p>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-xl border border-app-border bg-app-surface px-3 py-2 text-xs font-semibold text-app-muted sm:flex">
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            {projectIssues.length} issue{projectIssues.length === 1 ? '' : 's'}
          </span>
          <button
            type="button"
            onClick={() => openCreateIssue('todo')}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> New issue
          </button>
        </div>
      </motion.header>

      {/* Mobile status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 md:hidden">
        <button
          type="button"
          onClick={() => setMobileStatus('all')}
          className={`chip shrink-0 px-3 py-1.5 ${
            mobileStatus === 'all'
              ? 'bg-brand/15 text-brand'
              : 'bg-app-elevated text-app-muted'
          }`}
        >
          All
        </button>
        {STATUSES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setMobileStatus(s.id)}
            className="chip shrink-0 px-3 py-1.5"
            style={{
              backgroundColor:
                mobileStatus === s.id ? `${s.color}22` : 'rgb(var(--app-elevated))',
              color: mobileStatus === s.id ? s.color : 'rgb(var(--app-muted))',
            }}
          >
            {s.short}
            <span className="tabular-nums opacity-70">
              {projectIssues.filter((i) => i.status === s.id).length}
            </span>
          </button>
        ))}
      </div>

      {/* Board */}
      <KanbanBoard
        issues={visibleIssues}
        project={activeProject}
        key={activeProject.id}
      />
    </div>
  )
}
