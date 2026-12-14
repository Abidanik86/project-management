import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  SlidersHorizontal,
  MessageSquare,
  Paperclip,
  ArrowUpDown,
} from 'lucide-react'
import Avatar from './ui/Avatar'
import { StatusBadge, PriorityBadge } from './ui/Badges'
import EmptyState from './ui/EmptyState'
import { useBoard } from '../context/BoardContext'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import { STATUSES, PRIORITIES } from '../utils/constants'
import { formatRelativeTime } from '../utils/format'

const SORTS = [
  { id: 'updated', label: 'Last updated' },
  { id: 'created', label: 'Newest' },
  { id: 'priority', label: 'Priority' },
  { id: 'key', label: 'Key' },
]

export default function IssueList({ issues, title, emptyMessage, showProject }) {
  const { projects, commentCount } = useBoard()
  const { users: allUsers } = useAuth()
  const { openIssue } = useUI()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [sort, setSort] = useState('updated')
  const [asc, setAsc] = useState(false)

  const filtered = useMemo(() => {
    let list = issues.slice()

    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          (i.description || '').toLowerCase().includes(q) ||
          i.key.toLowerCase().includes(q),
      )
    }
    if (status !== 'all') list = list.filter((i) => i.status === status)
    if (priority !== 'all') list = list.filter((i) => i.priority === priority)

    const order = { urgent: 0, high: 1, medium: 2, low: 3 }
    list.sort((a, b) => {
      if (sort === 'created') return a.createdAt - b.createdAt
      if (sort === 'key') return Number(a.key) - Number(b.key)
      if (sort === 'priority') return order[a.priority] - order[b.priority]
      return a.updatedAt - b.updatedAt
    })
    return asc ? list.reverse() : list
  }, [issues, query, status, priority, sort, asc])

  const projectOf = (issue) => projects.find((p) => p.id === issue.projectId)

  return (
    <section className="surface-card overflow-hidden">
      <header className="flex flex-wrap items-center gap-3 border-b border-app-border px-5 py-4">
        <div>
          <h2 className="font-display text-sm font-bold tracking-tight text-app-text">
            {title}
          </h2>
          <p className="text-xs text-app-muted">
            {filtered.length} of {issues.length} issue
            {issues.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="relative ml-auto w-full sm:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-app-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search issues…"
            className="field h-9 py-0 pl-9 text-xs"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="field h-9 w-auto py-0 text-xs"
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="field h-9 w-auto py-0 text-xs"
          aria-label="Filter by priority"
        >
          <option value="all">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="field h-9 w-auto py-0 text-xs"
          aria-label="Sort issues"
        >
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setAsc((v) => !v)}
          aria-label="Toggle sort direction"
          className="btn-ghost h-9 px-2.5"
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
        </button>
      </header>

      {filtered.length === 0 ? (
        <EmptyState
          icon={SlidersHorizontal}
          title="No issues found"
          message={
            emptyMessage || 'Try changing the filters or search for something else.'
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left">
            <thead>
              <tr className="border-b border-app-border text-[10px] uppercase tracking-wider text-app-faint">
                <th className="px-5 py-2.5 font-semibold">Issue</th>
                {showProject && (
                  <th className="px-3 py-2.5 font-semibold">Project</th>
                )}
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Priority</th>
                <th className="px-3 py-2.5 font-semibold">Assignee</th>
                <th className="px-5 py-2.5 text-right font-semibold">Updated</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((issue, index) => {
                const assignee = allUsers.find((u) => u.id === issue.assigneeId)
                const project = projectOf(issue)
                const attachments = issue.attachments?.length || 0
                const comments = commentCount(issue.id)

                return (
                  <motion.tr
                    key={issue.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: Math.min(index * 0.02, 0.3) }}
                    onClick={() => openIssue(issue.id)}
                    className="cursor-pointer border-b border-app-border/60 transition-colors last:border-0 hover:bg-app-elevated/60"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[10px] font-bold text-app-faint">
                          {project?.key}-{issue.key}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-app-text">
                            {issue.title}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2.5 text-[10px] text-app-faint">
                            {attachments > 0 && (
                              <span className="flex items-center gap-1">
                                <Paperclip className="h-3 w-3" /> {attachments}
                              </span>
                            )}
                            {comments > 0 && (
                              <span className="flex items-center gap-1">
                                <MessageSquare className="h-3 w-3" /> {comments}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    {showProject && (
                      <td className="px-3 py-3 text-xs text-app-muted">
                        {project?.name || '—'}
                      </td>
                    )}
                    <td className="px-3 py-3">
                      <StatusBadge status={issue.status} size="xs" />
                    </td>
                    <td className="px-3 py-3">
                      <PriorityBadge priority={issue.priority} size="xs" />
                    </td>
                    <td className="px-3 py-3">
                      {assignee ? (
                        <span className="flex items-center gap-1.5">
                          <Avatar
                            name={assignee.displayName}
                            src={assignee.avatarId}
                            size="xs"
                          />
                          <span className="text-xs text-app-muted">
                            {assignee.displayName.split(' ')[0]}
                          </span>
                        </span>
                      ) : (
                        <span className="text-xs text-app-faint">Unassigned</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right text-xs text-app-faint">
                      {formatRelativeTime(issue.updatedAt)}
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
