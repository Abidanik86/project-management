import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const ToastContext = createContext(null)

let toastSeq = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const toast = useCallback(
    (message, options = {}) => {
      toastSeq += 1
      const id = `t_${toastSeq}`
      const entry = {
        id,
        message,
        title: options.title || null,
        variant: options.variant || 'default',
        duration: options.duration ?? 3200,
      }
      setToasts((prev) => [...prev.slice(-3), entry])
      if (entry.duration > 0) {
        const timer = setTimeout(() => dismiss(id), entry.duration)
        timers.current.set(id, timer)
      }
      return id
    },
    [dismiss],
  )

  const success = useCallback(
    (message, options) => toast(message, { ...options, variant: 'success' }),
    [toast],
  )
  const error = useCallback(
    (message, options) => toast(message, { ...options, variant: 'error' }),
    [toast],
  )
  const info = useCallback(
    (message, options) => toast(message, { ...options, variant: 'info' }),
    [toast],
  )

  const value = useMemo(
    () => ({ toasts, toast, success, error, info, dismiss }),
    [toasts, toast, success, error, info, dismiss],
  )

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
