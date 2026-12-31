import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function AdminGuard() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && (!user || user.role_id !== 1)) {
      navigate('/login')
    }
  }, [user, loading, navigate])

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: '#f9fafb' }}>
        <p style={{ color: '#999' }}>Vérification…</p>
      </div>
    )
  }

  if (!user || user.role_id !== 1) return null

  return <Outlet />
}
