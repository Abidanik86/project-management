import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CircleCheck, CircleAlert, Info, X } from 'lucide-react'
import { useToast } from '../../context/ToastContext'

const VARIANTS = {
  success: {
    icon: CircleCheck,
    ring: 'ring-emerald-500/25',
    tint: 'bg-emerald-500/12 text-emerald-500',
  },
  error: {
    icon: CircleAlert,
    ring: 'ring-rose-500/25',
    tint: 'bg-rose-500/12 text-rose-500',
  },
  info: {
    icon: Info,
    ring: 'ring-sky-500/25',
    tint: 'bg-sky-500/12 text-sky-500',
  },
  default: {
    icon: Info,
    ring: 'ring-brand/25',
    tint: 'bg-brand/12 text-brand',
  },
}

export default function Toaster() {
  const { toasts, dismiss } = useToast()
  if (typeof document === 'undefined') return null

  return createPortal(
    <div className="pointer-events-none fixed bottom-4 right-4 z-[90] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const variant = VARIANTS[t.variant] || VARIANTS.default
          const Icon = variant.icon
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border border-app-border bg-app-surface p-3.5 shadow-elevated ring-1 ${variant.ring}`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${variant.tint}`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                {t.title && (
                  <p className="text-sm font-semibold text-app-text">{t.title}</p>
                )}
                <p className="text-sm leading-snug text-app-muted">{t.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss"
                className="btn-subtle shrink-0 rounded-lg p-1.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>,
    document.body,
  )
}
