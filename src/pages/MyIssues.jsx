import IssueList from '../components/IssueList'
import EmptyState from '../components/ui/EmptyState'
import { useBoard } from '../context/BoardContext'
import { useAuth } from '../context/AuthContext'

export default function MyIssues() {
  const { issues } = useBoard()
  const { currentUser } = useAuth()

  const mine = issues.filter((i) => i.assigneeId === currentUser?.id)

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-app-text">
          My Assigned Issues
        </h1>
        <p className="mt-1 text-sm text-app-muted">
          Everything currently assigned to{' '}
          <span className="font-semibold text-app-text">
            {currentUser?.displayName}
          </span>
          .
        </p>
      </header>

      {mine.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            title="Nothing assigned to you"
            message="When a teammate assigns you an issue it will show up here."
          />
        </div>
      ) : (
        <IssueList
          issues={mine}
          title="Assigned to me"
          showProject
          emptyMessage="No issues match the current filters."
        />
      )}
    </div>
  )
}
