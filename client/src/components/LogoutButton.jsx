import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function LogoutButton({ compact = false }) {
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
        className={
          compact
            ? 'ios-pressable inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/20 px-3.5 py-1.5 text-[12px] font-semibold text-rose-100 transition-colors hover:bg-rose-500/30 disabled:cursor-not-allowed disabled:opacity-50'
            : 'ios-pressable flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/18 px-3.5 py-2.5 text-[13px] font-semibold text-rose-100 shadow-xs transition-colors hover:bg-rose-500/28 hover:text-white disabled:cursor-not-allowed disabled:opacity-50'
        }
        type="button"
        disabled={busy}
        onClick={handleLogout}
      >
        <LogOut className="h-4 w-4 text-rose-200" strokeWidth={2.1} />
        <span>{busy ? 'Dipping...' : 'Peace out'}</span>
      </button>
      {error && (
        <p className="mt-2 text-xs text-rose-400" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
