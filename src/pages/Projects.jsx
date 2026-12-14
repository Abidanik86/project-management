import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, FolderKanban } from 'lucide-react'
import ProjectCard from '../components/ProjectCard'
import ProjectModal from '../components/ProjectModal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import { useBoard } from '../context/BoardContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Projects() {
  const { projects, issues, createProject, updateProject, deleteProject, setActiveProjectId } =
    useBoard()
  const { users } = useAuth()
  const { success } = useToast()
  const navigate = useNavigate()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const openBoard = (project) => {
    setActiveProjectId(project.id)
    navigate('/board')
  }

  const handleDelete = async () => {
    const project = confirmDelete
    setConfirmDelete(null)
    await deleteProject(project.id)
    success(`${project.name} deleted`)
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-app-text">
            Projects
          </h1>
          <p className="mt-1 text-sm text-app-muted">
            Each project has its own board, issues and activity history.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> New project
        </button>
      </header>

      {projects.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            message="Create your first project to start tracking work on a board."
            action={
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="btn-primary"
              >
                <Plus className="h-4 w-4" /> Create project
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => {
            const list = issues.filter((i) => i.projectId === project.id)
            const memberIds = [...new Set(list.map((i) => i.assigneeId).filter(Boolean))]
            return (
              <ProjectCard
                key={project.id}
                project={project}
                issues={list}
                owner={users.find((u) => u.id === project.ownerId)}
                members={memberIds
                  .map((id) => users.find((u) => u.id === id))
                  .filter(Boolean)}
                onOpen={openBoard}
                onEdit={(p) => {
                  setEditing(p)
                  setModalOpen(true)
                }}
                onDelete={setConfirmDelete}
              />
            )
          })}
        </div>
      )}

      <ProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={async (payload) => {
          if (editing) updateProject(editing.id, payload)
          else createProject(payload)
        }}
        project={editing}
      />

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Delete this project?"
        message={`“${
          confirmDelete?.name || 'This project'
        }” and all of its issues will be permanently removed.`}
        confirmLabel="Delete project"
      />
    </div>
  )
}
