import IssueList from '../components/IssueList'
import { useBoard } from '../context/BoardContext'

export default function AllIssues() {
  const { issues } = useBoard()

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-app-text">
          All Issues
        </h1>
        <p className="mt-1 text-sm text-app-muted">
          Every issue across every project in this workspace.
        </p>
      </header>

      <IssueList
        issues={issues}
        title="All issues"
        showProject
        emptyMessage="No issues match the current filters."
      />
    </div>
  )
}
