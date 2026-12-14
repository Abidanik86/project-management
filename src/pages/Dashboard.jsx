import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  SquareKanban,
  TrendingUp,
  UsersRound,
  FolderKanban,
  ArrowRight,
  Zap,
} from 'lucide-react'
import DashboardStats from '../components/DashboardStats'
import ActivityTimeline from '../components/ActivityTimeline'
import IssueList from '../components/IssueList'
import Avatar from '../components/ui/Avatar'
import ProjectIcon from '../components/ui/ProjectIcon'
import EmptyState from '../components/ui/EmptyState'
import { useBoard } from '../context/BoardContext'
import { useAuth } from '../context/AuthContext'
import { percentage } from '../utils/format'

function SectionHeader({ icon: Icon, title, subtitle, action }) {
  return (
    <header className="mb-4 flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/12 text-brand">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <h2 className="font-display text-sm font-bold tracking-tight text-app-text">
          {title}
        </h2>
        {subtitle && <p className="text-[11px] text-app-muted">{subtitle}</p>}
      </div>
      {action && <div className="ml-auto">{action}</div>}
    </header>
  )
}

export default function Dashboard() {
  const { projects, issues, activity } = useBoard()
  const { users: allUsers, currentUser } = useAuth()

  const stats = useMemo(() => {
    const running = issues.filter((i) => i.status === 'running').length
    const complete = issues.filter((i) => i.status === 'complete').length
    const approved = issues.filter((i) => i.status === 'approved').length
    const mine = issues.filter(
      (i) => i.assigneeId === currentUser?.id && i.status !== 'complete',
    ).length
    return {
      projects: projects.length,
      totalIssues: issues.length,
      running,
      complete,
      approved,
      mine,
      donePercent: percentage(complete + approved, issues.length),
    }
  }, [issues, projects, currentUser])

  const recentIssues = useMemo(
    () =>
      issues
        .slice()
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 6),
    [issues],
  )

  const recentActivity = useMemo(() => activity.slice(0, 8), [activity])

  const projectProgress = useMemo(
    () =>
      projects.map((project) => {
        const list = issues.filter((i) => i.projectId === project.id)
        const done = list.filter(
          (i) => i.status === 'complete' || i.status === 'approved',
        ).length
        return {
          project,
          total: list.length,
          done,
          progress: percentage(done, list.length),
        }
      }),
    [projects, issues],
  )

  const workload = useMemo(
    () =>
      allUsers
        .map((user) => ({
          user,
          open: issues.filter(
            (i) =>
              i.assigneeId === user.id &&
              i.status !== 'complete' &&
              i.status !== 'approved',
          ).length,
          done: issues.filter(
            (i) =>
              i.assigneeId === user.id &&
              (i.status === 'complete' || i.status === 'approved'),
          ).length,
        }))
        .sort((a, b) => b.open - a.open),
    [allUsers, issues],
  )

  const maxLoad = Math.max(...workload.map((w) => w.open), 1)

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="surface-card relative overflow-hidden p-5 sm:p-6"
      >
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.4]" />
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-brand/20 blur-[80px]" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-accent/15 blur-[80px]" />

        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
              <Zap className="h-3.5 w-3.5" /> Workspace overview
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-app-text sm:text-3xl">
              Welcome back,{' '}
              <span className="text-gradient">
                {currentUser?.displayName?.split(' ')[0] || 'friend'}
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-app-muted">
              {stats.totalIssues === 0
                ? 'This workspace is empty. Create a project to start tracking issues on a Kanban board.'
                : `${stats.totalIssues} issues across ${stats.projects} projects. ${stats.running} of them are actively being worked on right now.`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to="/board" className="btn-primary">
              <SquareKanban className="h-4 w-4" /> Open board
            </Link>
            <Link to="/my-issues" className="btn-ghost">
              <TrendingUp className="h-4 w-4" /> My issues
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Stats */}
      <DashboardStats stats={stats} />

      <div className="grid gap-5 xl:grid-cols-3">
        {/* Recently updated */}
        <div className="xl:col-span-2">
          <SectionHeader
            icon={TrendingUp}
            title="Recently updated"
            subtitle="The latest changes across every project"
            action={
              <Link
                to="/issues"
                className="flex items-center gap-1 text-xs font-semibold text-brand transition hover:gap-2"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {recentIssues.length > 0 ? (
            <IssueList
              issues={recentIssues}
              title="Recently updated"
              showProject
              emptyMessage="Nothing has been touched yet."
            />
          ) : (
            <div className="surface-card">
              <EmptyState title="No issues yet" message="Create your first issue to get going." />
            </div>
          )}
        </div>

        {/* Activity */}
        <ActivityTimeline entries={recentActivity} users={allUsers} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Project progress */}
        <section className="surface-card p-5">
          <SectionHeader
            icon={FolderKanban}
            title="Project progress"
            subtitle="Completion across your workspaces"
          />
          <div className="space-y-4">
            {projectProgress.map(({ project, total, done, progress }) => (
              <div key={project.id}>
                <div className="mb-1.5 flex items-center gap-2">
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: `${project.color}22`,
                      color: project.color,
                    }}
                  >
                    <ProjectIcon name={project.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate text-[13px] font-semibold text-app-text">
                    {project.name}
                  </span>
                  <span className="ml-auto whitespace-nowrap text-[11px] text-app-faint">
                    {done}/{total} done
                  </span>
                  <span className="w-10 text-right text-[11px] font-bold tabular-nums text-app-text">
                    {progress}%
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-app-elevated">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: project.color }}
                  />
                </div>
              </div>
            ))}
            {projectProgress.length === 0 && (
              <p className="py-6 text-center text-sm text-app-faint">
                No projects yet.
              </p>
            )}
          </div>
        </section>

        {/* Team workload */}
        <section className="surface-card p-5">
          <SectionHeader
            icon={UsersRound}
            title="Team workload"
            subtitle="Open issues per member"
          />
          <div className="space-y-3">
            {workload.map(({ user, open, done }) => (
              <div key={user.id} className="flex items-center gap-3">
                <Avatar
                  name={user.displayName}
                  src={user.avatarId}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="truncate text-[13px] font-medium text-app-text">
                      {user.displayName}
                    </span>
                    <span className="whitespace-nowrap text-[10px] text-app-faint">
                      {done} done
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-app-elevated">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(open / maxLoad) * 100}%` }}
                      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-brand to-accent"
                    />
                  </div>
                </div>
                <span className="w-8 shrink-0 text-right text-sm font-bold tabular-nums text-app-text">
                  {open}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
