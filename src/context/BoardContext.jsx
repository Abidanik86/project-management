import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { v4 as uuid } from 'uuid'
import { storage, clearWorkspaceData } from '../utils/storage'
import { deleteBlob } from '../utils/imageDb'
import {
  SEED_PROJECTS,
  buildSeedIssues,
  buildSeedComments,
  buildSeedActivity,
  buildSeedNotifications,
} from '../utils/seed'
import { STATUS_MAP } from '../utils/constants'
import { useAuth } from './AuthContext'

const BoardContext = createContext(null)

const now = () => Date.now()

export function BoardProvider({ children }) {
  const { currentUser, users } = useAuth()

  const [projects, setProjects] = useState(
    () => storage.getProjects() || SEED_PROJECTS.map((p) => ({ ...p })),
  )
  const [issues, setIssues] = useState(() => storage.getIssues() || buildSeedIssues())
  const [comments, setComments] = useState(
    () => storage.getComments() || buildSeedComments(),
  )
  const [activity, setActivity] = useState(
    () => storage.getActivity() || buildSeedActivity(),
  )
  const [notifications, setNotifications] = useState(
    () => storage.getNotifications() || buildSeedNotifications(),
  )
  // Starts with no active project — the workspace begins empty.
  const [activeProjectId, setActiveProjectId] = useState(
    () => storage.getActiveProject() || SEED_PROJECTS[0]?.id || null,
  )

  useEffect(() => {
    storage.setProjects(projects)
  }, [projects])
  useEffect(() => {
    storage.setIssues(issues)
  }, [issues])
  useEffect(() => {
    storage.setComments(comments)
  }, [comments])
  useEffect(() => {
    storage.setActivity(activity)
  }, [activity])
  useEffect(() => {
    storage.setNotifications(notifications)
  }, [notifications])
  useEffect(() => {
    storage.setActiveProject(activeProjectId)
  }, [activeProjectId])

  const actorId = currentUser?.id || 'u_admin'

  const logActivity = useCallback(
    (entry) => {
      const record = {
        id: uuid(),
        createdAt: now(),
        actorId,
        ...entry,
      }
      setActivity((prev) => [record, ...prev].slice(0, 400))
      return record
    },
    [actorId],
  )

  const notify = useCallback((entry) => {
    const record = {
      id: uuid(),
      createdAt: now(),
      read: false,
      ...entry,
    }
    setNotifications((prev) => [record, ...prev].slice(0, 100))
  }, [])

  /* ----------------------------- projects ----------------------------- */
  const createProject = useCallback(
    (payload) => {
      const project = {
        id: `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        name: payload.name.trim(),
        key: (payload.key || payload.name.slice(0, 3)).toUpperCase(),
        description: payload.description || '',
        color: payload.color || '#8B5CF6',
        icon: payload.icon || 'Layers',
        ownerId: payload.ownerId || actorId,
        createdAt: now(),
      }
      setProjects((prev) => [...prev, project])
      setActiveProjectId(project.id)
      logActivity({ projectId: project.id, verb: `created the project ${project.name}` })
      notify({
        userId: project.ownerId,
        title: 'Project created',
        body: `${project.name} is ready for issues.`,
        kind: 'project',
      })
      return project
    },
    [actorId, logActivity, notify],
  )

  const updateProject = useCallback(
    (id, patch) => {
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      )
      const target = projects.find((p) => p.id === id)
      if (target && patch.name && patch.name !== target.name) {
        logActivity({
          projectId: id,
          verb: `renamed the project to ${patch.name}`,
        })
      }
    },
    [projects, logActivity],
  )

  const deleteProject = useCallback(
    async (id) => {
      const doomedIssues = issues.filter((i) => i.projectId === id)
      await Promise.all(
        doomedIssues.flatMap((issue) =>
          (issue.attachments || []).map((a) => deleteBlob(a.id)),
        ),
      )
      setIssues((prev) => prev.filter((i) => i.projectId !== id))
      setComments((prev) => prev.filter((c) => c.projectId !== id))
      setActivity((prev) => prev.filter((a) => a.projectId !== id))
      setProjects((prev) => prev.filter((p) => p.id !== id))
      setActiveProjectId((prev) => {
        if (prev !== id) return prev
        const remaining = projects.find((p) => p.id !== id)
        return remaining ? remaining.id : null
      })
    },
    [issues, projects],
  )

  /* ------------------------------ issues ------------------------------ */
  const nextIssueKey = useCallback(
    (projectId) => {
      const used = issues
        .filter((i) => i.projectId === projectId)
        .map((i) => Number(i.key))
      return String((used.length ? Math.max(...used) : 0) + 1)
    },
    [issues],
  )

  const createIssue = useCallback(
    (payload) => {
      const issue = {
        id: `i_${uuid().slice(0, 8)}`,
        key: nextIssueKey(payload.projectId),
        projectId: payload.projectId,
        title: payload.title.trim(),
        description: payload.description || '',
        status: payload.status || 'todo',
        priority: payload.priority || 'medium',
        assigneeId: payload.assigneeId || null,
        reporterId: actorId,
        attachments: payload.attachments || [],
        createdAt: now(),
        updatedAt: now(),
        order: Date.now(),
      }
      setIssues((prev) => [...prev, issue])
      logActivity({
        issueId: issue.id,
        projectId: issue.projectId,
        verb: `created the issue “${issue.title}”`,
      })
      if (issue.assigneeId && issue.assigneeId !== actorId) {
        notify({
          userId: issue.assigneeId,
          title: 'You were assigned an issue',
          body: issue.title,
          kind: 'assignment',
        })
      }
      return issue
    },
    [actorId, logActivity, nextIssueKey, notify],
  )

  const updateIssue = useCallback(
    (id, patch) => {
      const target = issues.find((i) => i.id === id)
      if (!target) return

      setIssues((prev) =>
        prev.map((i) =>
          i.id === id ? { ...i, ...patch, updatedAt: now() } : i,
        ),
      )

      if (patch.status && patch.status !== target.status) {
        logActivity({
          issueId: id,
          projectId: target.projectId,
          verb: `moved an issue to ${STATUS_MAP[patch.status]?.name || patch.status}`,
        })
      }
      if (patch.priority && patch.priority !== target.priority) {
        logActivity({
          issueId: id,
          projectId: target.projectId,
          verb: `changed priority to ${
            patch.priority.charAt(0).toUpperCase() + patch.priority.slice(1)
          }`,
        })
      }
      if (patch.assigneeId !== undefined && patch.assigneeId !== target.assigneeId) {
        const assignee = users.find((u) => u.id === patch.assigneeId)
        logActivity({
          issueId: id,
          projectId: target.projectId,
          verb: assignee
            ? `assigned an issue to ${assignee.displayName}`
            : 'unassigned an issue',
        })
        if (patch.assigneeId && patch.assigneeId !== actorId) {
          notify({
            userId: patch.assigneeId,
            title: 'You were assigned an issue',
            body: target.title,
            kind: 'assignment',
          })
        }
      }
    },
    [issues, logActivity, notify, users, actorId],
  )

  const deleteIssue = useCallback(
    async (id) => {
      const target = issues.find((i) => i.id === id)
      if (target) {
        await Promise.all(
          (target.attachments || []).map((a) => deleteBlob(a.id)),
        )
        logActivity({
          issueId: id,
          projectId: target.projectId,
          verb: `deleted the issue “${target.title}”`,
        })
      }
      setIssues((prev) => prev.filter((i) => i.id !== id))
      setComments((prev) => prev.filter((c) => c.issueId !== id))
    },
    [issues, logActivity],
  )

  /**
   * Moves an issue to a new status, optionally at a specific index.
   * `index` is the position of the card it was dropped on, measured inside
   * the destination column. Works for both cross-column moves and reordering
   * within the same column.
   */
  const moveIssue = useCallback(
    (id, status, index) => {
      const target = issues.find((i) => i.id === id)
      if (!target) return

      const column = issues
        .filter((i) => i.projectId === target.projectId && i.status === status)
        .sort((a, b) => a.order - b.order)

      const without = column.filter((i) => i.id !== id)
      const insertAt =
        index == null
          ? without.length
          : Math.max(0, Math.min(index, without.length))

      // Dropping a card back onto its own slot must not create a new order.
      const sameStatus = target.status === status
      const currentIndex = sameStatus ? column.findIndex((i) => i.id === id) : -1
      if (sameStatus && currentIndex === insertAt) return

      const ordered = [...without]
      ordered.splice(insertAt, 0, target)

      const orders = new Map()
      ordered.forEach((item, idx) => orders.set(item.id, idx + 1))

      setIssues((prev) =>
        prev.map((i) => {
          if (i.id === id) {
            return {
              ...i,
              status,
              order: orders.get(id) ?? i.order,
              updatedAt: now(),
            }
          }
          if (orders.has(i.id)) {
            return { ...i, order: orders.get(i.id) }
          }
          return i
        }),
      )

      if (target.status !== status) {
        logActivity({
          issueId: id,
          projectId: target.projectId,
          verb: `moved an issue to ${STATUS_MAP[status]?.name || status}`,
        })
      }
    },
    [issues, logActivity],
  )

  /* ----------------------------- comments ----------------------------- */
  const addComment = useCallback(
    (issueId, body) => {
      const target = issues.find((i) => i.id === issueId)
      if (!target || !body.trim()) return null
      const comment = {
        id: uuid(),
        issueId,
        projectId: target.projectId,
        authorId: actorId,
        body: body.trim(),
        createdAt: now(),
      }
      setComments((prev) => [...prev, comment])
      logActivity({
        issueId,
        projectId: target.projectId,
        verb: 'added a comment',
      })
      if (target.assigneeId && target.assigneeId !== actorId) {
        notify({
          userId: target.assigneeId,
          title: 'New comment on your issue',
          body: target.title,
          kind: 'comment',
        })
      }
      return comment
    },
    [actorId, issues, logActivity, notify],
  )

  const deleteComment = useCallback((id) => {
    setComments((prev) => prev.filter((c) => c.id !== id))
  }, [])

  /* --------------------------- notifications -------------------------- */
  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    )
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const clearNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  /** Empties the workspace back to a clean slate, keeping the current user. */
  const resetWorkspace = useCallback(() => {
    setProjects([])
    setIssues([])
    setComments([])
    setActivity([])
    setNotifications([])
    setActiveProjectId(null)
    clearWorkspaceData()
  }, [])

  /* ------------------------------ derived ----------------------------- */
  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || null,
    [projects, activeProjectId],
  )

  const projectIssues = useMemo(
    () => issues.filter((i) => i.projectId === activeProjectId),
    [issues, activeProjectId],
  )

  const issueComments = useCallback(
    (issueId) =>
      comments
        .filter((c) => c.issueId === issueId)
        .sort((a, b) => a.createdAt - b.createdAt),
    [comments],
  )

  const commentCount = useCallback(
    (issueId) => comments.filter((c) => c.issueId === issueId).length,
    [comments],
  )

  const issueActivity = useCallback(
    (issueId) => activity.filter((a) => a.issueId === issueId),
    [activity],
  )

  const myNotifications = useMemo(
    () =>
      notifications
        .filter((n) => n.userId === currentUser?.id)
        .sort((a, b) => b.createdAt - a.createdAt),
    [notifications, currentUser],
  )

  const value = useMemo(
    () => ({
      projects,
      issues,
      comments,
      activity,
      notifications,
      activeProjectId,
      activeProject,
      projectIssues,
      issueComments,
      commentCount,
      issueActivity,
      myNotifications,
      setActiveProjectId,
      createProject,
      updateProject,
      deleteProject,
      createIssue,
      updateIssue,
      deleteIssue,
      moveIssue,
      addComment,
      deleteComment,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      resetWorkspace,
      logActivity,
    }),
    [
      projects,
      issues,
      comments,
      activity,
      notifications,
      activeProjectId,
      activeProject,
      projectIssues,
      issueComments,
      commentCount,
      issueActivity,
      myNotifications,
      createProject,
      updateProject,
      deleteProject,
      createIssue,
      updateIssue,
      deleteIssue,
      moveIssue,
      addComment,
      deleteComment,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      resetWorkspace,
      logActivity,
    ],
  )

  return <BoardContext.Provider value={value}>{children}</BoardContext.Provider>
}

export function useBoard() {
  const ctx = useContext(BoardContext)
  if (!ctx) throw new Error('useBoard must be used inside BoardProvider')
  return ctx
}
