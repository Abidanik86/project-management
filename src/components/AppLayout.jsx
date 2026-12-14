import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import CommandPalette from './CommandPalette'
import IssueModal from './IssueModal'
import CreateIssueModal from './CreateIssueModal'
import ProfileModal from './ProfileModal'
import ProjectModal from './ProjectModal'
import { useUI } from '../context/UIContext'
import { useBoard } from '../context/BoardContext'

export default function AppLayout() {
  const {
    collapsed,
    setCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
    commandOpen,
    openCommand,
    closeCommand,
    openCreateIssue,
    activeIssueId,
    closeIssue,
    createIssueOpen,
    createIssueStatus,
    closeCreateIssue,
    profileOpen,
    openProfile,
    closeProfile,
  } = useUI()

  const { createProject, updateProject } = useBoard()
  const location = useLocation()

  const [projectModalOpen, setProjectModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState(null)

  // Global shortcut: Ctrl/Cmd + K opens the command palette.
  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openCommand()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openCommand])

  // Close the mobile drawer whenever navigation happens.
  useEffect(() => {
    setMobileNavOpen(false)
  }, [location.pathname, setMobileNavOpen])

  const openProjectModal = (project = null) => {
    setEditingProject(project)
    setProjectModalOpen(true)
  }

  const handleProjectSubmit = async (payload) => {
    if (editingProject) {
      updateProject(editingProject.id, payload)
    } else {
      createProject(payload)
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-app-bg">
      {/* Desktop sidebar */}
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((v) => !v)}
        onCreateProject={() => openProjectModal()}
      />

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-[60] md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              className="absolute inset-y-0 left-0 w-64 border-r border-app-border bg-app-sidebar"
            >
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="btn-subtle absolute right-3 top-3 z-10 rounded-lg p-2"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="h-full w-64">
                <Sidebar
                  variant="drawer"
                  collapsed={false}
                  onToggle={() => setMobileNavOpen(false)}
                  onNavigate={() => setMobileNavOpen(false)}
                  onCreateProject={() => {
                    setMobileNavOpen(false)
                    openProjectModal()
                  }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onOpenCommand={openCommand}
          onCreateIssue={() => openCreateIssue('todo')}
          onToggleMobileNav={() => setMobileNavOpen(true)}
          onOpenProfile={openProfile}
        />

        <main className="min-h-0 flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto w-full max-w-[110rem] px-3 pb-10 pt-4 sm:px-5 sm:pt-5"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={closeCommand}
        onCreateIssue={() => openCreateIssue('todo')}
      />

      <IssueModal issueId={activeIssueId} onClose={closeIssue} />
      <CreateIssueModal
        open={createIssueOpen}
        initialStatus={createIssueStatus}
        onClose={closeCreateIssue}
      />
      <ProfileModal open={profileOpen} onClose={closeProfile} />
      <ProjectModal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onSubmit={handleProjectSubmit}
        project={editingProject}
      />
    </div>
  )
}
