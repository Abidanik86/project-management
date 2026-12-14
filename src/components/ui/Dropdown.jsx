import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

/**
 * Lightweight popover menu with outside-click and Escape handling.
 * Positions itself under the trigger and flips above near the viewport bottom.
 */
export default function Dropdown({
  trigger,
  children,
  align = 'right',
  width = 'w-56',
  className = '',
}) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0, placement: 'bottom' })
  const triggerRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const onPointerDown = (event) => {
      if (
        !menuRef.current?.contains(event.target) &&
        !triggerRef.current?.contains(event.target)
      ) {
        setOpen(false)
      }
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onDismiss = () => setOpen(false)

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onDismiss)
    window.addEventListener('scroll', onDismiss, true)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onDismiss)
      window.removeEventListener('scroll', onDismiss, true)
    }
  }, [open])

  const position = () => {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    const estimatedHeight = 340
    const below = window.innerHeight - rect.bottom
    const placement = below < estimatedHeight && rect.top > estimatedHeight ? 'top' : 'bottom'
    const top = placement === 'bottom' ? rect.bottom + 8 : rect.top - 8
    setCoords({ top, left: rect.left, right: rect.right, placement })
  }

  const toggle = () => {
    if (!open) {
      position()
      setOpen(true)
    } else {
      setOpen(false)
    }
  }

  return (
    <>
      <span ref={triggerRef} onClick={toggle} className="inline-flex">
        {trigger}
      </span>
      <AnimatePresence>
        {open && (
          // The backdrop must not swallow pointer events: if it did, every
          // outside click would land inside the menu ref and the dropdown
          // could never be dismissed. The menu itself re-enables them.
          <div ref={menuRef} className="fixed inset-0 z-[75] pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: coords.placement === 'top' ? 6 : -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: coords.placement === 'top' ? 4 : -4, scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              style={{
                top: coords.top,
                // Anchor to the trigger's edge so the menu stays flush with it
                // regardless of how wide the menu actually renders.
                ...(align === 'right'
                  ? { right: window.innerWidth - coords.right }
                  : { left: coords.left }),
              }}
              className={`absolute ${width} pointer-events-auto origin-top overflow-hidden rounded-2xl border border-app-border bg-app-surface p-1.5 shadow-elevated ${className}`}
            >
              {typeof children === 'function'
                ? children({ close: () => setOpen(false) })
                : children}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
