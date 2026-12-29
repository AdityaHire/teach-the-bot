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
    <div className="flex flex-col items-stretch">
      <button
        className="w-full rounded-lg border border-zinc-200 bg-[#fbfbfa] px-3 py-2 text-left text-sm font-medium text-zinc-800 transition-colors duration-150 hover:border-zinc-300 hover:bg-[#ededeb] disabled:cursor-not-allowed disabled:opacity-50"
        type="button"
        disabled={busy}
        onClick={handleLogout}
      >
        {busy ? 'Logging out...' : 'Log out'}
      </button>
      {error && (
        <p className="mt-2 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
