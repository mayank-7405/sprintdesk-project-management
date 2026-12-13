import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import { EmptyState, ErrorMessage, Spinner } from './components/ui'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import AppLayout from './layouts/AppLayout'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import Issues from './pages/Issues'
import Kanban from './pages/Kanban'
import Profile from './pages/Profile'
import ProjectDetails from './pages/ProjectDetails'
import Projects from './pages/Projects'
import Team from './pages/Team'

/** Logged-out visitors can only reach login and register; everything else needs a user. */
function AppRoutes() {
  const { user, loading, error } = useAuth()

  if (loading) return <Spinner label="Opening SprintDesk…" />
  if (error) {
    return (
      <div className="mx-auto max-w-md p-6">
        <ErrorMessage message={error} onRetry={() => window.location.reload()} />
      </div>
    )
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectDetails />} />
        <Route path="tasks" element={<Issues kind="task" />} />
        <Route path="board" element={<Kanban />} />
        <Route path="bugs" element={<Issues kind="bug" />} />
        <Route path="team" element={<Team />} />
        <Route path="profile" element={<Profile />} />
        <Route path="login" element={<Navigate to="/" replace />} />
        <Route path="register" element={<Navigate to="/" replace />} />
        <Route
          path="*"
          element={
            <EmptyState title="Page not found" action={<Link to="/" className="btn-primary">Go to dashboard</Link>}>
              That address does not exist.
            </EmptyState>
          }
        />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
