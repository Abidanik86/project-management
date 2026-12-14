import { motion } from 'framer-motion'
import { Pencil, Trash2, Users, ListTodo, ArrowUpRight } from 'lucide-react'
import Avatar from './ui/Avatar'
import ProjectIcon from './ui/ProjectIcon'
import { percentage } from '../utils/format'

export default function ProjectCard({
  project,
  issues,
  owner,
  members,
  onOpen,
  onEdit,
  onDelete,
}) {
  const total = issues.length
  const done = issues.filter(
    (i) => i.status === 'complete' || i.status === 'approved',
  ).length
  const progress = percentage(done, total)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
      className="surface-card group relative overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-[0.18] transition-opacity duration-300 group-hover:opacity-30"
        style={{
          backgroundImage: `linear-gradient(180deg, ${project.color}, transparent)`,
        }}
      />

      <div className="relative p-5">
        <div className="flex items-start gap-3">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
            style={{ backgroundColor: `${project.color}22`, color: project.color }}
          >
            <ProjectIcon name={project.icon} className="h-5 w-5" />
          </span>

          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-[15px] font-bold tracking-tight text-app-text">
              {project.name}
            </h3>
            <p className="font-mono text-[11px] font-bold tracking-wider text-app-faint">
              {project.key}
            </p>
          </div>

          <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              type="button"
              onClick={() => onEdit(project)}
              aria-label={`Edit ${project.name}`}
              className="btn-subtle rounded-lg p-1.5"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              aria-label={`Delete ${project.name}`}
              className="btn-subtle rounded-lg p-1.5 text-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-[13px] leading-relaxed text-app-muted">
          {project.description || 'No description yet.'}
        </p>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-app-muted">Progress</span>
            <span className="font-bold tabular-nums text-app-text">{progress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-app-elevated">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full"
              style={{ backgroundColor: project.color }}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-app-border pt-3.5">
          <div className="flex items-center gap-3 text-[11px] text-app-faint">
            <span className="flex items-center gap-1">
              <ListTodo className="h-3.5 w-3.5" /> {total}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" /> {members.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {members.slice(0, 4).map((m) => (
                <Avatar
                  key={m.id}
                  name={m.displayName}
                  src={m.avatarId}
                  size="xs"
                  className="ring-2 ring-app-surface"
                />
              ))}
              {members.length > 4 && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-app-elevated text-[9px] font-bold text-app-muted ring-2 ring-app-surface">
                  +{members.length - 4}
                </span>
              )}
            </div>
            {owner && (
              <span title={`Owner: ${owner.displayName}`}>
                <Avatar
                  name={owner.displayName}
                  src={owner.avatarId}
                  size="xs"
                />
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpen(project)}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-app-border py-2 text-xs font-semibold text-app-muted transition hover:border-brand/40 hover:text-brand"
        >
          Open board <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  )
}
