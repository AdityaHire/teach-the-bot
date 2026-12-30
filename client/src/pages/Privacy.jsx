import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Privacy() {
  const { user } = useAuth()

  const content = (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-5 py-10 sm:px-8">
      <header>
        {!user && (
          <p className="mb-4">
            <Link
              className="text-[14px] font-semibold text-[#4F46E5] hover:underline"
              to="/login"
            >
              Back to log in
            </Link>
          </p>
        )}
        <span className="inline-block rounded-full bg-[#EEF0FF] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#4F46E5] uppercase">
          Legal
        </span>
        <h1 className="ios-display mt-2.5 text-[30px] font-bold text-[#1A1A2E]">
          Privacy Policy
        </h1>
        <p className="mt-1.5 text-[15px] text-[#6E6E73]">
          How your account and session data are handled.
        </p>
      </header>
      <div className="ios-card grid gap-5 rounded-2xl p-6">
        <section>
          <h2 className="mb-1.5 text-[15px] font-semibold text-[#1C1C1E]">
            1. Information stored
          </h2>
          <p className="text-[14px] leading-relaxed text-[#3A3A3C]">
            We store your account email, hashed password, practice sessions,
            conversation summaries, and scoring results so you can review your
            history and revisit past gaps.
          </p>
        </section>
        <section>
          <h2 className="mb-1.5 text-[15px] font-semibold text-[#1C1C1E]">
            2. Session isolation
          </h2>
          <p className="text-[14px] leading-relaxed text-[#3A3A3C]">
            Your sessions, scores, and gap memory are scoped strictly to your
            authenticated account and are not shared with other users.
          </p>
        </section>
        <section>
          <h2 className="mb-1.5 text-[15px] font-semibold text-[#1C1C1E]">
            3. Authentication cookies
          </h2>
          <p className="text-[14px] leading-relaxed text-[#3A3A3C]">
            Authentication uses an HTTP-only session cookie to keep you signed
            in securely across requests.
          </p>
        </section>
      </div>
    </main>
  )

  if (user) return <AppHeader>{content}</AppHeader>

  return (
    <div className="app-canvas-bg flex min-h-screen flex-col">
      {content}
      <SiteFooter />
    </div>
  )
}
