import { Link, Navigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Signup() {
  const { user, loading, signup } = useAuth()
  if (loading) return <p className="app-page">Checking your session...</p>
  if (user) return <Navigate to="/" replace />

  return (
    <main className="app-page auth-page">
      <AuthForm label="Sign up" onSubmit={signup} />
      <Link to="/login">Have an account? Log in</Link>
    </main>
  )
}
