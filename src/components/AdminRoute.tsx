
import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="loading-screen">Verifying administrator access...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (!isAdmin) {
    return (
      <section className="page">
        <div className="empty-state">
          <h1>Administrators only</h1>
          <p>This account does not have access to Creator Studio.</p>
          <Link className="outline" to="/">Back to home</Link>
        </div>
      </section>
    )
  }

  return <>{children}</>
}
