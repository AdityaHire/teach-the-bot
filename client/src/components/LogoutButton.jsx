import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function LogoutButton() {
  const { logout } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setBusy(true)
    setError('')
    try {
      await logout()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not log out. Please try again.',
      )
      setBusy(false)
    }
  }

  return (
    <div className="logout-action">
      <button
        className="secondary-button"
        type="button"
        disabled={busy}
        onClick={handleLogout}
      >
        {busy ? 'Logging out...' : 'Log out'}
      </button>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
