import { motion } from 'framer-motion'
import { Activity } from 'lucide-react'
import Avatar from './ui/Avatar'
import { formatRelativeTime } from '../utils/format'

export default function ActivityTimeline({ entries, users, title = 'Recent activity' }) {
  return (
    <section className="surface-card p-5">
      <header className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/12 text-brand">
          <Activity className="h-4 w-4" />
        </span>
        <h2 className="font-display text-sm font-bold tracking-tight text-app-text">
          {title}
        </h2>
        <span className="ml-auto rounded-full bg-app-elevated px-2 py-0.5 text-[11px] font-semibold tabular-nums text-app-muted">
          {entries.length}
        </span>
      </header>

      {entries.length === 0 ? (
        <p className="py-8 text-center text-sm text-app-faint">
          No activity recorded yet.
        </p>
      ) : (
        <ol className="relative space-y-4 before:absolute before:left-[15px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-app-border">
          {entries.map((entry, index) => {
            const actor = users.find((u) => u.id === entry.actorId)
            return (
              <motion.li
                key={entry.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.035, 0.35) }}
                className="relative flex gap-3"
              >
                <span className="relative z-10">
                  <Avatar
                    name={actor?.displayName || '?'}
                    src={actor?.avatarId}
                    size="sm"
                    className="ring-4 ring-app-surface"
                  />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-[13px] leading-snug text-app-muted">
                    <b className="font-semibold text-app-text">
                      {actor?.displayName || 'Someone'}
                    </b>{' '}
                    {entry.verb}
                  </p>
                  <p className="mt-0.5 text-[10px] text-app-faint">
                    {formatRelativeTime(entry.createdAt)}
                  </p>
                </div>
              </motion.li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
