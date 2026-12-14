import { useEffect, useState } from 'react'
import { getImageUrl } from '../../utils/imageDb'
import { initials, stringToHue } from '../../utils/format'

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-lg',
}

/**
 * Avatar with an optional uploaded image. Falls back to a deterministic
 * gradient built from the display name so every member looks distinct.
 */
export default function Avatar({
  name = '',
  src = null,
  size = 'md',
  className = '',
  ring = true,
}) {
  // The resolved URL is tracked together with the id it belongs to, so a
  // changed `src` never shows the previous image while the new one loads.
  const [loaded, setLoaded] = useState({ id: null, url: null })

  useEffect(() => {
    if (!src) return undefined
    let alive = true
    getImageUrl(src).then((resolved) => {
      if (alive) setLoaded({ id: src, url: resolved })
    })
    return () => {
      alive = false
    }
  }, [src])

  const url = loaded.id === src ? loaded.url : null

  const hue = stringToHue(name || 'pf')
  const dimension = SIZES[size] || SIZES.md

  if (url) {
    return (
      <img
        src={url}
        alt={name || 'avatar'}
        className={`${dimension} shrink-0 rounded-full object-cover ${
          ring ? 'ring-2 ring-app-surface' : ''
        } ${className}`}
      />
    )
  }

  return (
    <span
      className={`${dimension} inline-flex shrink-0 items-center justify-center rounded-full font-bold uppercase tracking-wide text-white ${
        ring ? 'ring-2 ring-app-surface' : ''
      } ${className}`}
      style={{
        backgroundImage: `linear-gradient(135deg, hsl(${hue} 72% 58%), hsl(${
          (hue + 42) % 360
        } 68% 46%))`,
      }}
      title={name}
    >
      {initials(name)}
    </span>
  )
}
