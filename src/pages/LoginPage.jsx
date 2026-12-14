import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Lock, User, Sparkles, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const location = useLocation()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('1234')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    document.title = 'Sign in · ProjectFlow'
  }, [])

  if (isAuthenticated) {
    return <Navigate to={location.state?.from || '/dashboard'} replace />
  }

  const submit = (event) => {
    event.preventDefault()
    setError('')

    if (!username.trim()) {
      setError('Please enter your username.')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      return
    }

    setLoading(true)
    window.setTimeout(() => {
      const result = login(username, password, remember)
      if (!result.ok) {
        setError(result.error)
        setLoading(false)
      }
    }, 650)
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35]" />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        className="pointer-events-none absolute -left-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-brand/25 blur-[100px]"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, delay: 0.2, ease: 'easeOut' }}
        className="pointer-events-none absolute -bottom-48 -right-32 h-[32rem] w-[32rem] rounded-full bg-accent/20 blur-[110px]"
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md"
      >
        {/* Brand */}
        <div className="mb-7 flex flex-col items-center text-center">
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-accent shadow-glow"
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7 text-white" fill="none">
              <path
                d="M4 6.5A2.5 2.5 0 0 1 6.5 4h3A2.5 2.5 0 0 1 12 6.5v11A2.5 2.5 0 0 0 9.5 15h-3A2.5 2.5 0 0 0 4 17.5v-11Z"
                fill="currentColor"
                opacity="0.95"
              />
              <path
                d="M20 6.5A2.5 2.5 0 0 0 17.5 4h-3A2.5 2.5 0 0 0 12 6.5v11A2.5 2.5 0 0 1 14.5 15h3A2.5 2.5 0 0 1 20 17.5v-11Z"
                fill="currentColor"
                opacity="0.55"
              />
            </svg>
          </motion.span>
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-app-text">
            Welcome back to <span className="text-gradient">ProjectFlow</span>
          </h1>
          <p className="mt-1.5 text-sm text-app-muted">
            Sign in to pick up where your team left off.
          </p>
        </div>

        {/* Glass panel */}
        <div className="glass rounded-3xl p-6 shadow-elevated sm:p-7">
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="username" className="field-label">
                Username
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-app-faint" />
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value)
                    setError('')
                  }}
                  placeholder="admin"
                  className="field pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-app-faint" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="••••"
                  className="field pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="btn-subtle absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-app-muted">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-app-border bg-app-elevated text-brand focus:ring-2 focus:ring-brand/40"
                />
                Remember me
              </label>
              <span className="text-xs text-app-faint">Default account</span>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-500"
              >
                {error}
              </motion.p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <Sparkles className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 flex items-center gap-3 rounded-xl border border-app-border bg-app-elevated/60 px-3.5 py-3">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
            <p className="text-xs leading-relaxed text-app-muted">
              Default account — username <b className="text-app-text">admin</b>, password{' '}
              <b className="text-app-text">1234</b>. Change it from your profile after
              signing in.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-app-faint">
          ProjectFlow · Premium Kanban & Issue Tracker
        </p>
      </motion.div>
    </div>
  )
}
