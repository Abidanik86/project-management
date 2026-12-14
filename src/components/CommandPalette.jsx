import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Search,
  CornerDownLeft,
  SquareKanban,
  FolderKanban,
  ListTodo,
  Rows3,
  Plus,
  LayoutDashboard,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useBoard } from '../context/BoardContext'
import { StatusBadge, PriorityBadge } from './ui/Badges'
import ProjectIcon from './ui/ProjectIcon'

/** Fuzzy-ish scoring: exact > prefix > substring > character sequence. */
function score(text, query) {
  if (!query) return 1
  const t = text.toLowerCase()
  const q = query.toLowerCase()
  if (t === q) return 1000
  if (t.startsWith(q)) return 500
  const idx = t.indexOf(q)
  if (idx >= 0) return 300 - idx
  let ti = 0
  let hits = 0
  for (const ch of q) {
    const found = t.indexOf(ch, ti)
    if (found >= 0) {
      hits += 1
      ti = found + 1
    }
  }
  if (hits === q.length) return 120
  if (hits > 0) return hits * 8
  return 0
}

export default function CommandPalette({ open, onClose, onCreateIssue }) {
  const { projects, issues, setActiveProjectId } = useBoard()
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (open) {
      setQuery('')
      setCursor(0)
      setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  const results = useMemo(() => {
    if (!query.trim()) {
      return [
        ...projects.slice(0, 4).map((p) => ({
          kind: 'project',
          id: p.id,
          title: p.name,
          subtitle: `${p.key} · project`,
          icon: 'project',
          color: p.color,
        })),
        ...issues.slice(0, 5).map((i) => ({
          kind: 'issue',
          id: i.id,
          title: i.title,
          subtitle: `${i.key} · ${i.status}`,
          icon: 'issue',
          status: i.status,
          priority: i.priority,
        })),
      ]
    }

    const projectHits = projects
      .map((p) => ({ ...p, s: Math.max(score(p.name, query), score(p.key, query)) }))
      .filter((p) => p.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 4)
      .map((p) => ({
        kind: 'project',
        id: p.id,
        title: p.name,
        subtitle: `${p.key} · project`,
        icon: 'project',
        color: p.color,
      }))

    const issueHits = issues
      .map((i) => ({
        ...i,
        s: Math.max(score(i.title, query), score(i.description, query), score(i.key, query)),
      }))
      .filter((i) => i.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 8)
      .map((i) => ({
        kind: 'issue',
        id: i.id,
        title: i.title,
        subtitle: `${i.key} · ${i.status}`,
        icon: 'issue',
        status: i.status,
        priority: i.priority,
      }))

    return [...projectHits, ...issueHits]
  }, [query, projects, issues])

  useEffect(() => {
    setCursor(0)
  }, [query])

  const go = (item) => {
    if (!item) return
    onClose()
    if (item.kind === 'project') {
      setActiveProjectId(item.id)
      navigate('/board')
    } else {
      navigate('/board')
      window.setTimeout(
        () => window.dispatchEvent(new CustomEvent('pf:open-issue', { detail: item.id })),
        120,
      )
    }
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setCursor((c) => Math.min(c + 1, results.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setCursor((c) => Math.max(c - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      go(results[cursor])
    } else if (event.key === 'Escape') {
      onClose()
    }
  }

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${cursor}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [cursor])

  const actions = [
    { id: 'new-issue', title: 'Create a new issue', subtitle: 'Action', icon: Plus },
    { id: 'board', title: 'Open Kanban board', subtitle: 'Navigate', icon: SquareKanban },
    { id: 'projects', title: 'Go to projects', subtitle: 'Navigate', icon: FolderKanban },
    { id: 'dashboard', title: 'Go to overview', subtitle: 'Navigate', icon: LayoutDashboard },
    { id: 'my-issues', title: 'Go to my issues', subtitle: 'Navigate', icon: ListTodo },
    { id: 'all-issues', title: 'Go to all issues', subtitle: 'Navigate', icon: Rows3 },
  ]

  const actionHits = query
    ? actions
        .map((a) => ({ ...a, s: score(a.title, query) }))
        .filter((a) => a.s > 0)
        .slice(0, 4)
    : actions.slice(0, 3)

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="surface-card relative w-full max-w-xl overflow-hidden shadow-elevated"
          >
            <div className="flex items-center gap-3 border-b border-app-border px-4">
              <Search className="h-4 w-4 shrink-0 text-app-faint" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search projects, issues or actions…"
                className="h-14 flex-1 bg-transparent text-sm text-app-text placeholder:text-app-faint focus:outline-none"
              />
              <kbd className="rounded-md border border-app-border bg-app-elevated px-1.5 py-0.5 font-mono text-[10px] text-app-faint">
                ESC
              </kbd>
            </div>

            <div ref={listRef} className="max-h-[55vh] overflow-y-auto p-2">
              {actionHits.length > 0 && (
                <p className="px-2.5 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-app-faint">
                  Actions
                </p>
              )}
              {actionHits.map((a, idx) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    onClose()
                    if (a.id === 'new-issue') onCreateIssue?.()
                    else navigate(`/${a.id}`)
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition ${
                    idx === cursor ? 'bg-brand/10' : 'hover:bg-app-elevated'
                  }`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-app-elevated text-app-muted">
                    <a.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-app-text">
                      {a.title}
                    </span>
                    <span className="block text-[11px] text-app-faint">{a.subtitle}</span>
                  </span>
                </button>
              ))}

              {results.length > 0 && (
                <p className="px-2.5 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-app-faint">
                  Results
                </p>
              )}

              {results.map((item, idx) => {
                const index = idx + actionHits.length
                const active = index === cursor
                return (
                  <button
                    key={`${item.kind}-${item.id}`}
                    data-index={index}
                    type="button"
                    onMouseEnter={() => setCursor(index)}
                    onClick={() => go(item)}
                    className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition ${
                      active ? 'bg-brand/10' : 'hover:bg-app-elevated'
                    }`}
                  >
                    {item.icon === 'project' ? (
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: `${item.color}22`,
                          color: item.color,
                        }}
                      >
                        <ProjectIcon name="Layers" className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-app-elevated">
                        <SquareKanban className="h-4 w-4 text-app-muted" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-app-text">
                        {item.title}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5">
                        {item.status && <StatusBadge status={item.status} size="xs" />}
                        {item.priority && <PriorityBadge priority={item.priority} size="xs" />}
                        <span className="truncate text-[11px] text-app-faint">
                          {item.subtitle}
                        </span>
                      </span>
                    </span>
                    {active && (
                      <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-app-faint" />
                    )}
                  </button>
                )
              })}

              {results.length === 0 && actionHits.length === 0 && (
                <p className="px-4 py-10 text-center text-sm text-app-faint">
                  No matches for “{query}”.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
