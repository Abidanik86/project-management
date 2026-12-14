import UserManagement from '../components/UserManagement'
import { useAuth } from '../context/AuthContext'

export default function Team() {
  const { isAdmin } = useAuth()

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-app-text">
          Team Members
        </h1>
        <p className="mt-1 text-sm text-app-muted">
          {isAdmin
            ? 'Add, edit and remove people, and control what each member can do.'
            : 'Your team members and their roles in this workspace.'}
        </p>
      </header>

      <UserManagement />
    </div>
  )
}
