import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const UIContext = createContext(null)

/**
 * Shared UI state for cross-cutting interactions: the command palette,
 * the issue detail modal, the create-issue modal, the profile modal and
 * the responsive sidebar.
 */
export function UIProvider({ children }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [activeIssueId, setActiveIssueId] = useState(null)
  const [createIssueOpen, setCreateIssueOpen] = useState(false)
  const [createIssueStatus, setCreateIssueStatus] = useState('todo')
  const [profileOpen, setProfileOpen] = useState(false)

  const openIssue = useCallback((issueId) => setActiveIssueId(issueId), [])
  const closeIssue = useCallback(() => setActiveIssueId(null), [])
  const openCreateIssue = useCallback((status = 'todo') => {
    setCreateIssueStatus(status)
    setCreateIssueOpen(true)
  }, [])
  const closeCreateIssue = useCallback(() => setCreateIssueOpen(false), [])
  const openProfile = useCallback(() => setProfileOpen(true), [])
  const closeProfile = useCallback(() => setProfileOpen(false), [])
  const openCommand = useCallback(() => setCommandOpen(true), [])
  const closeCommand = useCallback(() => setCommandOpen(false), [])

  const value = useMemo(
    () => ({
      collapsed,
      setCollapsed,
      mobileNavOpen,
      setMobileNavOpen,
      commandOpen,
      openCommand,
      closeCommand,
      activeIssueId,
      openIssue,
      closeIssue,
      createIssueOpen,
      createIssueStatus,
      openCreateIssue,
      closeCreateIssue,
      profileOpen,
      openProfile,
      closeProfile,
    }),
    [
      collapsed,
      mobileNavOpen,
      commandOpen,
      openCommand,
      closeCommand,
      activeIssueId,
      openIssue,
      closeIssue,
      createIssueOpen,
      createIssueStatus,
      openCreateIssue,
      closeCreateIssue,
      profileOpen,
      openProfile,
      closeProfile,
    ],
  )

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}

export function useUI() {
  const ctx = useContext(UIContext)
  if (!ctx) throw new Error('useUI must be used inside UIProvider')
  return ctx
}
