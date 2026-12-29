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
      <h2 className="text-2xl font-semibold tracking-tight text-zinc-950">
        {label}
      </h2>
      <div className="grid gap-1.5">
        <label
          className="font-mono text-xs tracking-wider text-zinc-500 uppercase"
          htmlFor="auth-email"
        >
          Email
        </label>
        <input
          id="auth-email"
          className="w-full rounded-lg border border-zinc-200 bg-[#f7f7f5] px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="grid gap-1.5">
        <label
          className="font-mono text-xs tracking-wider text-zinc-500 uppercase"
          htmlFor="auth-password"
        >
          Password
        </label>
        <input
          id="auth-password"
          className="w-full rounded-lg border border-zinc-200 bg-[#f7f7f5] px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none"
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
      {error && (
        <p
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}
      <button
        className="mt-1 inline-flex h-10 w-full items-center justify-center rounded-lg bg-zinc-950 px-4 text-sm font-medium text-zinc-50 transition-colors duration-150 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
        type="submit"
        disabled={busy}
      >
        {busy ? 'Please wait...' : label}
      </button>
    </form>
  )
}
