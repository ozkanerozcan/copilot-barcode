import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const ProtectedRoute = ({ children, requireAdmin = false, requirePrivilege = false }) => {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner" style={{ margin: '0 auto' }}></div>
          <p className="mt-4 text-secondary">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Check for admin-only routes
  if (requireAdmin && profile?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  // Check for privileged routes (admin or supervisor)
  if (requirePrivilege && profile?.role !== 'admin' && profile?.role !== 'supervisor') {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
