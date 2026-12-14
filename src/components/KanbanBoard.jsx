import { useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  pointerWithin,
  rectIntersection,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import KanbanColumn from './KanbanColumn'
import { STATUSES } from '../utils/constants'
import { useBoard } from '../context/BoardContext'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'

function collisionDetectionStrategy(args) {
  const pointer = pointerWithin(args)
  if (pointer.length > 0) return pointer
  const rect = rectIntersection(args)
  if (rect.length > 0) return rect
  return closestCorners(args)
}

export default function KanbanBoard({ issues, project }) {
  const { moveIssue, commentCount } = useBoard()
  const { users } = useAuth()
  const { openIssue, openCreateIssue } = useUI()
  const [activeId, setActiveId] = useState(null)
  const [overColumn, setOverColumn] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const columns = useMemo(() => {
    const map = {}
    STATUSES.forEach((status) => {
      map[status.id] = issues
        .filter((i) => i.status === status.id)
        .sort((a, b) => a.order - b.order)
    })
    return map
  }, [issues])

  const activeIssue = activeId ? issues.find((i) => i.id === activeId) : null

  const onDragStart = ({ active }) => {
    setActiveId(active.id)
  }

  const onDragOver = ({ over }) => {
    if (!over) {
      setOverColumn(null)
      return
    }
    if (over.data.current?.type === 'column') {
      setOverColumn(over.data.current.status)
    } else {
      const found = Object.entries(columns).find(([, list]) =>
        list.some((i) => i.id === over.id),
      )
      setOverColumn(found ? found[0] : null)
    }
  }

  const onDragEnd = ({ active, over }) => {
    setActiveId(null)
    setOverColumn(null)
    if (!over) return

    const dragged = issues.find((i) => i.id === active.id)
    if (!dragged) return

    // Dropped back onto itself -> nothing to do.
    if (over.id === active.id) return

    // Dropped on a column (not on a card) -> append to the end of that column.
    if (over.data.current?.type === 'column') {
      const status = over.data.current.status
      moveIssue(active.id, status, columns[status].length)
      return
    }

    // Dropped on a card -> move into that card's column, at that card's spot.
    const overIssue = issues.find((i) => i.id === over.id)
    if (!overIssue) return

    const destination = columns[overIssue.status] || []
    const index = destination.findIndex((i) => i.id === over.id)
    moveIssue(active.id, overIssue.status, index < 0 ? destination.length : index)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetectionStrategy}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        setActiveId(null)
        setOverColumn(null)
      }}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUSES.map((status) => (
          <KanbanColumn
            key={status.id}
            status={status}
            issues={columns[status.id]}
            users={users}
            project={project}
            isOver={overColumn === status.id}
            commentCount={commentCount}
            onOpenIssue={(issue) => openIssue(issue.id)}
            onCreateIssue={(s) => openCreateIssue(s)}
            onQuickMove={(issueId, statusId) => moveIssue(issueId, statusId)}
          />
        ))}
      </div>

      <DragOverlay
        dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.22,1,0.36,1)' }}
        style={{ pointerEvents: 'none' }}
      >
        {activeIssue ? (
          <div className="w-[19rem] rotate-2 cursor-grabbing rounded-2xl border border-brand/40 bg-app-surface p-3.5 shadow-elevated sm:w-[21rem]">
            <span className="font-mono text-[10px] font-bold tracking-wider text-app-faint">
              {project?.key}-{activeIssue.key}
            </span>
            <h4 className="mt-1 text-[13.5px] font-semibold leading-snug text-app-text">
              {activeIssue.title}
            </h4>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
