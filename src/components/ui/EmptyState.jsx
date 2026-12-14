import { motion } from 'framer-motion'

/** Friendly empty state used across boards, lists and detail panels. */
export default function EmptyState({
  icon: Icon,
  title = 'Nothing here yet',
  message = '',
  action = null,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex flex-col items-center justify-center px-6 py-12 text-center ${className}`}
    >
      {Icon && (
        <div className="relative mb-4">
          <span className="absolute inset-0 rounded-2xl bg-brand/15 blur-xl" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-app-border bg-app-elevated text-app-faint">
            <Icon className="h-6 w-6" />
          </span>
        </div>
      )}
      <p className="font-display text-base font-bold text-app-text">{title}</p>
      {message && (
        <p className="mt-1 max-w-xs text-sm leading-relaxed text-app-muted">{message}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  )
}
