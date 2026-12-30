import { Lock, Mail } from 'lucide-react'
import { useState } from 'react'

export default function AuthForm({ label, onSubmit }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')

    try {
      await onSubmit({ email, password })
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'The request failed.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <h2 className="ios-title text-[24px] font-bold text-[#1A1A2E]">
        {label}
      </h2>
      <div className="grid gap-1.5">
        <label className="sr-only" htmlFor="auth-email">
          Email
        </label>
        <div className="flex items-center gap-2.5 rounded-2xl border border-indigo-950/10 bg-[#F6F7FF] px-3.5 py-2.5 focus-within:border-[#4F46E5]/50 focus-within:bg-white">
          <Mail className="h-4 w-4 shrink-0 text-[#8E8EA0]" strokeWidth={2} />
          <input
            id="auth-email"
            className="w-full bg-transparent text-[14px] text-[#1A1A2E] placeholder:text-[#8E8EA0] focus:outline-none"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-1.5">
        <label className="sr-only" htmlFor="auth-password">
          Password
        </label>
        <div className="flex items-center gap-2.5 rounded-2xl border border-indigo-950/10 bg-[#F6F7FF] px-3.5 py-2.5 focus-within:border-[#4F46E5]/50 focus-within:bg-white">
          <Lock className="h-4 w-4 shrink-0 text-[#8E8EA0]" strokeWidth={2} />
          <input
            id="auth-password"
            className="w-full bg-transparent text-[14px] text-[#1A1A2E] placeholder:text-[#8E8EA0] focus:outline-none"
            type="password"
            autoComplete={
              label === 'Log in' ? 'current-password' : 'new-password'
            }
            placeholder="Password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
      </div>
      {error && (
        <p
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] text-rose-600"
          role="alert"
        >
          {error}
        </p>
      )}
      <button
        className="indigo-btn ios-pressable mt-1 inline-flex h-11 w-full items-center justify-center rounded-full px-4 text-[15px] font-semibold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
        type="submit"
        disabled={busy}
      >
        {busy ? 'Please wait...' : label}
      </button>
    </form>
  )
}
