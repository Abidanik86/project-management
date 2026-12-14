import { motion } from 'framer-motion'
import {
  FolderKanban,
  ListTodo,
  LoaderCircle,
  CircleCheckBig,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import Counter from './ui/Counter'

const ICONS = {
  FolderKanban,
  ListTodo,
  LoaderCircle,
  CircleCheckBig,
  ShieldCheck,
  TrendingUp,
}

const TONES = {
  brand: {
    gradient: 'from-brand/18 to-brand/[0.02]',
    icon: 'bg-brand/12 text-brand',
    ring: 'ring-brand/20',
  },
  accent: {
    gradient: 'from-accent/18 to-accent/[0.02]',
    icon: 'bg-accent/12 text-accent',
    ring: 'ring-accent/20',
  },
  amber: {
    gradient: 'from-amber-500/18 to-amber-500/[0.02]',
    icon: 'bg-amber-500/12 text-amber-500',
    ring: 'ring-amber-500/20',
  },
  emerald: {
    gradient: 'from-emerald-500/18 to-emerald-500/[0.02]',
    icon: 'bg-emerald-500/12 text-emerald-500',
    ring: 'ring-emerald-500/20',
  },
  rose: {
    gradient: 'from-rose-500/18 to-rose-500/[0.02]',
    icon: 'bg-rose-500/12 text-rose-500',
    ring: 'ring-rose-500/20',
  },
  sky: {
    gradient: 'from-sky-500/18 to-sky-500/[0.02]',
    icon: 'bg-sky-500/12 text-sky-500',
    ring: 'ring-sky-500/20',
  },
}

export default function DashboardStats({ stats }) {
  const cards = [
    {
      id: 'projects',
      label: 'Total Projects',
      value: stats.projects,
      icon: 'FolderKanban',
      tone: 'brand',
      caption: 'Active workspaces',
    },
    {
      id: 'issues',
      label: 'Total Issues',
      value: stats.totalIssues,
      icon: 'ListTodo',
      tone: 'sky',
      caption: 'Across all projects',
      progress: stats.totalIssues ? 100 : 0,
    },
    {
      id: 'running',
      label: 'In Progress',
      value: stats.running,
      icon: 'LoaderCircle',
      tone: 'amber',
      caption: 'Currently being worked on',
    },
    {
      id: 'complete',
      label: 'Completed',
      value: stats.complete,
      icon: 'CircleCheckBig',
      tone: 'emerald',
      caption: 'Development finished',
      progress: stats.donePercent,
    },
    {
      id: 'approved',
      label: 'Pending Approval',
      value: stats.approved,
      icon: 'ShieldCheck',
      tone: 'accent',
      caption: 'Waiting on review',
    },
    {
      id: 'mine',
      label: 'Assigned to Me',
      value: stats.mine,
      icon: 'TrendingUp',
      tone: 'rose',
      caption: 'Your open workload',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      {cards.map((card, index) => {
        const Icon = ICONS[card.icon]
        const tone = TONES[card.tone]
        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -3 }}
            className="surface-card group relative overflow-hidden p-4"
          >
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${tone.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
            />
            <div className="relative flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-app-muted">
                  {card.label}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-app-text">
                  <Counter value={card.value} />
                </p>
                <p className="mt-1 truncate text-[11px] text-app-faint">{card.caption}</p>
              </div>
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${tone.icon} ${tone.ring}`}
              >
                <Icon className="h-5 w-5" />
              </span>
            </div>

            {typeof card.progress === 'number' && (
              <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-app-elevated">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(card.progress, 100)}%` }}
                  transition={{ duration: 0.9, delay: 0.2 + index * 0.05 }}
                  className="h-full rounded-full bg-gradient-to-r from-brand to-accent"
                />
              </div>
            )}
          </motion.div>
        )
      })}
    </div>
  )
}
