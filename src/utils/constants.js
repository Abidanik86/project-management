/**
 * Shared domain constants: statuses, priorities, roles and their visual tokens.
 */

export const STORAGE_KEYS = {
  theme: 'pf.theme',
  session: 'pf.session',
  users: 'pf.users',
  projects: 'pf.projects',
  issues: 'pf.issues',
  comments: 'pf.comments',
  activity: 'pf.activity',
  notifications: 'pf.notifications',
  activeProject: 'pf.activeProject',
  seedVersion: 'pf.seedVersion',
}

/**
 * Bumped whenever the bundled starting data changes. Stored alongside the
 * data so a browser that already holds an older seed can be migrated to the
 * new starting point instead of keeping stale demo content.
 */
export const SEED_VERSION = 2

export const STATUSES = [
  {
    id: 'todo',
    name: 'To Do',
    short: 'To Do',
    icon: 'CircleDashed',
    color: '#6366F1',
    description: 'New issues and pending tasks',
  },
  {
    id: 'running',
    name: 'Running',
    short: 'Running',
    icon: 'CircleDot',
    color: '#F59E0B',
    description: 'Currently being worked on',
  },
  {
    id: 'complete',
    name: 'Complete',
    short: 'Complete',
    icon: 'CircleCheckBig',
    color: '#10B981',
    description: 'Development finished',
  },
  {
    id: 'approved',
    name: 'Checked & Approved',
    short: 'Approved',
    icon: 'BadgeCheck',
    color: '#06B6D4',
    description: 'Reviewed and approved',
  },
]

export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.id, s]))

export const PRIORITIES = [
  {
    id: 'low',
    name: 'Low',
    icon: 'SignalLow',
    color: 'rgb(var(--c-prio-low))',
    tint: 'rgb(var(--c-prio-low) / 0.14)',
    fg: 'text-emerald-500',
    ring: 'ring-emerald-500/25',
  },
  {
    id: 'medium',
    name: 'Medium',
    icon: 'SignalMedium',
    color: 'rgb(var(--c-prio-medium))',
    tint: 'rgb(var(--c-prio-medium) / 0.14)',
    fg: 'text-blue-500',
    ring: 'ring-blue-500/25',
  },
  {
    id: 'high',
    name: 'High',
    icon: 'SignalHigh',
    color: 'rgb(var(--c-prio-high))',
    tint: 'rgb(var(--c-prio-high) / 0.15)',
    fg: 'text-amber-500',
    ring: 'ring-amber-500/25',
  },
  {
    id: 'urgent',
    name: 'Urgent',
    icon: 'Flame',
    color: 'rgb(var(--c-prio-urgent))',
    tint: 'rgb(var(--c-prio-urgent) / 0.15)',
    fg: 'text-rose-500',
    ring: 'ring-rose-500/25',
  },
]

export const PRIORITY_MAP = Object.fromEntries(PRIORITIES.map((p) => [p.id, p]))

export const ROLES = [
  {
    id: 'admin',
    name: 'Admin',
    description: 'Full access — manage users, projects and settings.',
  },
  {
    id: 'member',
    name: 'Member',
    description: 'Can create and work on issues within assigned projects.',
  },
]

export const ROLE_MAP = Object.fromEntries(ROLES.map((r) => [r.id, r]))

export const PROJECT_COLORS = [
  '#8B5CF6',
  '#06B6D4',
  '#10B981',
  '#F59E0B',
  '#F43F5E',
  '#3B82F6',
  '#EC4899',
  '#6366F1',
]

export const PROJECT_ICONS = [
  'Layers',
  'Rocket',
  'Zap',
  'Target',
  'Briefcase',
  'Sparkles',
  'Code',
  'Palette',
]

export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024 // 2 MB
export const MAX_AVATAR_BYTES = 512 * 1024 // 512 KB
export const ACCEPTED_IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/webp',
  'image/svg+xml',
]
