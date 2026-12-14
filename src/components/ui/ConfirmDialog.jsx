import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { TriangleAlert } from 'lucide-react'

export default function ConfirmDialog({
  open,
  onCancel,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
}) {
  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onCancel}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="surface-card relative w-full max-w-sm overflow-hidden p-6 text-center shadow-elevated"
          >
            <div
              className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${
                variant === 'danger'
                  ? 'bg-rose-500/12 text-rose-500'
                  : 'bg-brand/12 text-brand'
              }`}
            >
              <TriangleAlert className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-app-text">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-app-muted">{message}</p>
            <div className="mt-6 flex gap-2.5">
              <button type="button" onClick={onCancel} className="btn-ghost flex-1">
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={variant === 'danger' ? 'btn-danger flex-1' : 'btn-primary flex-1'}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
