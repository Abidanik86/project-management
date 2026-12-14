import {
  Layers,
  Rocket,
  Zap,
  Target,
  Briefcase,
  Sparkles,
  Code,
  Palette,
} from 'lucide-react'

const ICONS = {
  Layers,
  Rocket,
  Zap,
  Target,
  Briefcase,
  Sparkles,
  Code,
  Palette,
}

export default function ProjectIcon({ name, className = 'h-4 w-4' }) {
  const Icon = ICONS[name] || Layers
  return <Icon className={className} />
}
