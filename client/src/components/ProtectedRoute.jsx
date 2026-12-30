import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="app-canvas-bg flex min-h-screen items-center justify-center px-6 text-sm text-[#6E6E73]">
        Checking your session...
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />

  return <Outlet />
}
