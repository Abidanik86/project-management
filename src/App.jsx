import { Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import { BoardProvider } from './context/BoardContext'
import { UIProvider } from './context/UIContext'
import ProtectedRoute from './components/ProtectedRoute'
import Toaster from './components/ui/Toaster'
import AppLayout from './components/AppLayout'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import Board from './pages/Board'
import AllIssues from './pages/AllIssues'
import MyIssues from './pages/MyIssues'
import Projects from './pages/Projects'
import Team from './pages/Team'
import Settings from './pages/Settings'

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BoardProvider>
            <UIProvider>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/board" element={<Board />} />
                  <Route path="/issues" element={<AllIssues />} />
                  <Route path="/my-issues" element={<MyIssues />} />
                  <Route path="/projects" element={<Projects />} />
                  <Route path="/team" element={<Team />} />
                  <Route path="/settings" element={<Settings />} />
                </Route>
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
              <Toaster />
            </UIProvider>
          </BoardProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
