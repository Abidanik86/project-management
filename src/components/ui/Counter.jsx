import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'

/** Counts up to `value` with an eased spring. */
export default function Counter({ value = 0, suffix = '', prefix = '' }) {
  const motionValue = useMotionValue(0)
  const spring = useSpring(motionValue, {
    stiffness: 90,
    damping: 22,
    restDelta: 0.01,
  })
  const display = useTransform(spring, (latest) => Math.round(latest))

  useEffect(() => {
    const timeout = setTimeout(() => {
      motionValue.set(Number(value) || 0)
    }, 60)
    return () => clearTimeout(timeout)
  }, [value, motionValue])

  return (
    <motion.span className="tabular-nums">
      {prefix}
      <motion.span>{display}</motion.span>
      {suffix}
    </motion.span>
  )
}
