import { memo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Paperclip, MessageSquare, GripVertical, ArrowRight } from 'lucide-react'
import Avatar from './ui/Avatar'
import { PriorityBadge } from './ui/Badges'
import { formatRelativeTime } from '../utils/format'

function IssueCard({
  issue,
  onOpen,
  users,
  project,
  onQuickMove,
  quickTargets,
  commentCount,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: issue.id, data: { type: 'issue', issue } })

  const assignee = users.find((u) => u.id === issue.assigneeId)
  const attachments = issue.attachments?.length || 0
  const comments = commentCount ?? issue.commentCount ?? 0

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} className="group relative">
      <div
        onClick={() => onOpen(issue)}
        className="cursor-pointer rounded-2xl border border-app-border bg-app-surface p-3.5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-elevated"
      >
        <span
          className="absolute left-0 top-3 h-[calc(100%-1.5rem)] w-[3px] rounded-r-full opacity-0 transition-opacity group-hover:opacity-100"
          style={{ backgroundColor: `var(--c-prio-${issue.priority})` }}
        />

        <div className="flex items-start gap-2">
          <button
            type="button"
            {...listeners}
            onClick={(e) => e.stopPropagation()}
            aria-label="Drag issue"
            className="-ml-1 mt-0.5 cursor-grab rounded-md p-0.5 text-app-faint opacity-0 transition-opacity hover:bg-app-elevated group-hover:opacity-100 active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-bold tracking-wider text-app-faint">
                {project?.key}-{issue.key}
              </span>
              <PriorityBadge priority={issue.priority} size="xs" />
            </div>

            <h4 className="mt-1.5 line-clamp-2 text-[13.5px] font-semibold leading-snug text-app-text">
              {issue.title}
            </h4>

            {issue.description && (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-app-muted">
                {issue.description}
              </p>
            )}

            <div className="mt-3 flex items-center gap-2.5 text-[11px] text-app-faint">
              {assignee && (
                <span className="flex items-center gap-1.5">
                  <Avatar
                    name={assignee.displayName}
                    src={assignee.avatarId}
                    size="xs"
                  />
                  <span className="max-w-[6rem] truncate">{assignee.displayName}</span>
                </span>
              )}

              {attachments > 0 && (
                <span className="flex items-center gap-1">
                  <Paperclip className="h-3 w-3" />
                  {attachments}
                </span>
              )}
              {comments > 0 && (
                <span className="flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  {comments}
                </span>
              )}

              <span className="ml-auto whitespace-nowrap">
                {formatRelativeTime(issue.updatedAt)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile quick move */}
      {onQuickMove && quickTargets && quickTargets.length > 0 && (
        <div className="mt-1.5 flex items-center gap-1.5 md:hidden">
          <ArrowRight className="h-3 w-3 text-app-faint" />
          {quickTargets.map((target) => (
            <button
              key={target.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onQuickMove(target.id)
              }}
              className="rounded-lg border border-app-border bg-app-elevated px-2 py-1 text-[10px] font-semibold text-app-muted"
            >
              {target.short}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default memo(IssueCard)
