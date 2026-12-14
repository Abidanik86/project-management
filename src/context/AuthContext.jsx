import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { storage } from '../utils/storage'
import { SEED_USERS } from '../utils/seed'
import { deleteBlob } from '../utils/imageDb'

const AuthContext = createContext(null)

// Only the bootstrap administrator ships with a fresh install.
const FALLBACK_USERS = SEED_USERS.map((u) => ({ ...u }))

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => storage.getUsers() || FALLBACK_USERS)
  const [currentUser, setCurrentUser] = useState(() => storage.getSession())

  useEffect(() => {
    storage.setUsers(users)
  }, [users])

  useEffect(() => {
    storage.setSession(currentUser)
  }, [currentUser])

  const login = useCallback(
    (username, password, remember = true) => {
      const user = users.find(
        (u) =>
          u.username.toLowerCase() === String(username).trim().toLowerCase() &&
          u.password === password,
      )
      if (!user) return { ok: false, error: 'Invalid username or password.' }

      const session = {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
        avatarId: user.avatarId || null,
        email: user.email || '',
        title: user.title || '',
        remember,
        signedInAt: Date.now(),
      }
      setCurrentUser(session)
      return { ok: true, user: session }
    },
    [users],
  )

  const logout = useCallback(() => {
    setCurrentUser(null)
    storage.setSession(null)
  }, [])

  const updateProfile = useCallback((id, patch) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)))
    setCurrentUser((prev) => (prev && prev.id === id ? { ...prev, ...patch } : prev))
  }, [])

  const addUser = useCallback((payload) => {
    const username = String(payload.username || '').trim()
    const created = {
      id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      username,
      displayName: payload.displayName?.trim() || username,
      password: payload.password || '1234',
      role: payload.role || 'member',
      email: payload.email || '',
      title: payload.title || '',
      avatarId: payload.avatarId || null,
      createdAt: Date.now(),
    }
    setUsers((prev) => [...prev, created])
    return created
  }, [])

  const removeUser = useCallback(
    async (id) => {
      const target = users.find((u) => u.id === id)
      if (target?.avatarId) await deleteBlob(target.avatarId)
      setUsers((prev) => prev.filter((u) => u.id !== id))
      setCurrentUser((prev) => (prev && prev.id === id ? null : prev))
    },
    [users],
  )

  const changePassword = useCallback(
    (id, currentPassword, newPassword) => {
      const target = users.find((u) => u.id === id)
      if (!target) return { ok: false, error: 'Account not found.' }
      if (target.password !== currentPassword) {
        return { ok: false, error: 'Current password is incorrect.' }
      }
      if (!newPassword || newPassword.length < 4) {
        return { ok: false, error: 'New password must be at least 4 characters.' }
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, password: newPassword } : u)),
      )
      return { ok: true }
    },
    [users],
  )

  const resetAllData = useCallback(() => {
    clearAll()
    setUsers(FALLBACK_USERS)
    setCurrentUser(null)
  }, [])

  const value = useMemo(
    () => ({
      users,
      currentUser,
      isAuthenticated: Boolean(currentUser),
      isAdmin: currentUser?.role === 'admin',
      login,
      logout,
      updateProfile,
      addUser,
      removeUser,
      changePassword,
    }),
    [
      users,
      currentUser,
      login,
      logout,
      updateProfile,
      addUser,
      removeUser,
      changePassword,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
