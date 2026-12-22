import { Link, Navigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { user, loading, login } = useAuth()
  if (loading) return <p className="app-page">Checking your session...</p>
  if (user) return <Navigate to="/" replace />

  return (
    <main className="app-page auth-page">
      <AuthForm label="Log in" onSubmit={login} />
      <Link to="/signup">New here? Sign up</Link>
    </main>
  )
}
