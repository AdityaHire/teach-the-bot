import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Privacy() {
  const { user } = useAuth()

  const content = (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-10">
      <header>
        {!user && (
          <p className="mb-4">
            <Link
              className="text-sm font-medium text-zinc-900 underline underline-offset-4"
              to="/login"
            >
              Back to log in
            </Link>
          </p>
        )}
        <p className="font-mono text-xs tracking-wider text-zinc-500 uppercase">
          Legal
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-950">
          Privacy Policy
        </h1>
        <p className="mt-1.5 text-sm text-zinc-600">
          How your account and session data are handled.
        </p>
      </header>
      <div className="grid gap-5 rounded-xl border border-zinc-200 bg-[#fbfbfa] p-6">
        <section>
          <h2 className="mb-1.5 text-base font-semibold text-zinc-950">
            1. Information stored
          </h2>
          <p className="text-sm leading-relaxed text-zinc-700">
            We store your account email, hashed password, practice sessions,
            conversation summaries, and scoring results so you can review your
            history and revisit past gaps.
          </p>
        </section>
        <section>
          <h2 className="mb-1.5 text-base font-semibold text-zinc-950">
            2. Session isolation
          </h2>
          <p className="text-sm leading-relaxed text-zinc-700">
            Your sessions, scores, and gap memory are scoped strictly to your
            authenticated account and are not shared with other users.
          </p>
        </section>
        <section>
          <h2 className="mb-1.5 text-base font-semibold text-zinc-950">
            3. Authentication cookies
          </h2>
          <p className="text-sm leading-relaxed text-zinc-700">
            Authentication uses an HTTP-only session cookie to keep you signed
            in securely across requests.
          </p>
        </section>
      </div>
    </main>
  )

  if (user) return <AppHeader>{content}</AppHeader>

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f7f5]">
      {content}
      <SiteFooter />
    </div>
  )
}
