import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, CircleDashed, CircleDot, CircleCheckBig, BadgeCheck } from 'lucide-react'
import IssueCard from './IssueCard'
import EmptyState from './ui/EmptyState'
import { STATUSES } from '../utils/constants'

const ICONS = { CircleDashed, CircleDot, CircleCheckBig, BadgeCheck }

export default function KanbanColumn({
  status,
  issues,
  users,
  project,
  onOpenIssue,
  onCreateIssue,
  onQuickMove,
  commentCount,
  isOver,
}) {
  const { setNodeRef, isOver: dropOver } = useDroppable({
    id: `column-${status.id}`,
    data: { type: 'column', status: status.id },
  })

  const Icon = ICONS[status.icon] || CircleDashed
  const highlighted = isOver || dropOver

  return (
    <div
      ref={setNodeRef}
      className={`flex h-full w-[19rem] shrink-0 flex-col rounded-2xl border p-3 transition-colors duration-200 sm:w-[21rem] ${
        highlighted
          ? 'border-brand/50 bg-brand/[0.06]'
          : 'border-app-border bg-app-elevated/40'
      }`}
    >
      {/* Header */}
      <div className="mb-3 flex items-center gap-2.5 px-1">
        <span
          className="flex h-7 w-7 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${status.color}1f`, color: status.color }}
        >
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="font-display text-[13px] font-bold uppercase tracking-wide text-app-text">
          {status.name}
        </h3>
        <span
          className="rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums"
          style={{ backgroundColor: `${status.color}1f`, color: status.color }}
        >
          {issues.length}
        </span>
        <button
          type="button"
          onClick={() => onCreateIssue(status.id)}
          aria-label={`Add issue to ${status.name}`}
          className="btn-subtle ml-auto rounded-lg p-1.5"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Cards */}
      <div className="min-h-0 flex-1 overflow-y-auto px-0.5 pb-1">
        <SortableContext
          items={issues.map((i) => i.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2.5">
            <AnimatePresence initial={false}>
              {issues.map((issue) => (
                <motion.div
                  key={issue.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                >
                  <IssueCard
                    issue={issue}
                    users={users}
                    project={project}
                    onOpen={onOpenIssue}
                    onQuickMove={(statusId) => onQuickMove(issue.id, statusId)}
                    quickTargets={STATUSES.filter((s) => s.id !== issue.status).map(
                      (s) => ({ id: s.id, short: s.short }),
                    )}
                    commentCount={commentCount(issue.id)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </SortableContext>

        {issues.length === 0 && (
          <EmptyState
            icon={Icon}
            title="No issues here"
            message={`Drop an issue into ${status.name} or create a new one.`}
            className="py-8"
          />
        )}
      </div>
    </div>
  )
}
