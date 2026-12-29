import { Link, Navigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Signup() {
  const { user, loading, signup } = useAuth()
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f7f5] px-6 text-sm text-zinc-500">
        Checking your session...
      </main>
    )
  }
  if (user) return <Navigate to="/" replace />

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f7f5]">
      <main className="grid flex-1 lg:grid-cols-2">
        <section className="hidden flex-col justify-between border-r border-zinc-200 bg-[#f2f2ef] p-12 lg:flex">
          <p className="font-mono text-xs tracking-wider text-zinc-500 uppercase">
            Teach the Bot
          </p>
          <div className="max-w-md">
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
              Build real understanding through active recall.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              Create an account to save practice sessions, track topic scores,
              and revisit past gaps automatically.
            </p>
          </div>
          <p className="text-xs text-zinc-500">Active recall practice</p>
        </section>

        <section className="flex flex-col justify-center px-6 py-12 sm:px-12">
          <div className="mx-auto w-full max-w-sm rounded-xl border border-zinc-200 bg-[#fbfbfa] p-7">
            <AuthForm label="Sign up" onSubmit={signup} />
            <p className="mt-5 text-sm text-zinc-600">
              Already have an account?{' '}
              <Link
                className="font-medium text-zinc-950 underline underline-offset-4 hover:text-zinc-700"
                to="/login"
              >
                Log in
              </Link>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
