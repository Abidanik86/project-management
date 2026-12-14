import { STORAGE_KEYS } from './constants'

/**
 * Thin, forgiving wrapper around localStorage. Every read is guarded so a
 * corrupted or blocked store never breaks the app.
 */
export function readStore(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw == null) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function writeStore(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeStore(key) {
  try {
    window.localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

export const storage = {
  getUsers: () => readStore(STORAGE_KEYS.users, null),
  setUsers: (v) => writeStore(STORAGE_KEYS.users, v),
  getProjects: () => readStore(STORAGE_KEYS.projects, null),
  setProjects: (v) => writeStore(STORAGE_KEYS.projects, v),
  getIssues: () => readStore(STORAGE_KEYS.issues, null),
  setIssues: (v) => writeStore(STORAGE_KEYS.issues, v),
  getComments: () => readStore(STORAGE_KEYS.comments, null),
  setComments: (v) => writeStore(STORAGE_KEYS.comments, v),
  getActivity: () => readStore(STORAGE_KEYS.activity, null),
  setActivity: (v) => writeStore(STORAGE_KEYS.activity, v),
  getNotifications: () => readStore(STORAGE_KEYS.notifications, null),
  setNotifications: (v) => writeStore(STORAGE_KEYS.notifications, v),
  getSession: () => readStore(STORAGE_KEYS.session, null),
  setSession: (v) => writeStore(STORAGE_KEYS.session, v),
  getActiveProject: () => readStore(STORAGE_KEYS.activeProject, null),
  setActiveProject: (v) => writeStore(STORAGE_KEYS.activeProject, v),
  getTheme: () => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.theme)
    } catch {
      return null
    }
  },
  setTheme: (v) => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, v)
    } catch {
      /* ignore */
    }
  },
}

export function clearAll() {
  Object.values(STORAGE_KEYS).forEach((key) => removeStore(key))
}

/**
 * Removes workspace content while keeping preferences (theme) and the seed
 * version marker intact.
 */
export function clearWorkspaceData() {
  ;[
    STORAGE_KEYS.users,
    STORAGE_KEYS.projects,
    STORAGE_KEYS.issues,
    STORAGE_KEYS.comments,
    STORAGE_KEYS.activity,
    STORAGE_KEYS.notifications,
    STORAGE_KEYS.activeProject,
  ].forEach(removeStore)
}

/**
 * Discards data written by an older seed version.
 *
 * The theme and the signed-in session are preserved so the user keeps their
 * preferences and stays signed in; only the seeded workspace content is
 * dropped. Returns true when a migration was performed.
 */
export function migrateSeedIfNeeded(currentVersion) {
  const stored = readStore(STORAGE_KEYS.seedVersion, null)
  if (stored === currentVersion) return false

  removeStore(STORAGE_KEYS.users)
  removeStore(STORAGE_KEYS.projects)
  removeStore(STORAGE_KEYS.issues)
  removeStore(STORAGE_KEYS.comments)
  removeStore(STORAGE_KEYS.activity)
  removeStore(STORAGE_KEYS.notifications)
  removeStore(STORAGE_KEYS.activeProject)
  writeStore(STORAGE_KEYS.seedVersion, currentVersion)
  return true
}
