import { Link, Navigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Signup() {
  const { user, loading, signup } = useAuth()
  if (loading) {
    return (
      <main className="app-canvas-bg flex min-h-screen items-center justify-center px-6 text-sm text-[#6E6E73]">
        Checking your session...
      </main>
    )
  }
  if (user) return <Navigate to="/" replace />

  return (
    <main className="app-canvas-bg flex min-h-screen items-center justify-center p-5 sm:p-8 lg:p-12">
      <div className="ios-card grid w-full max-w-5xl overflow-hidden rounded-[32px] lg:min-h-[600px] lg:grid-cols-2">
        {/* Left Welcome Pane */}
        <section className="flex flex-col justify-between bg-gradient-to-br from-[#EEF0FF] via-[#E5E7FF] to-[#DDD6FE]/60 p-8 sm:p-12 lg:p-14">
          <div className="flex items-center gap-2.5 text-[16px] font-bold tracking-tight text-[#4F46E5]">
            <img src="/favicon.svg" alt="" className="h-8 w-8 rounded-lg" />
            <span>Teach the Bot</span>
          </div>

          <div className="my-auto flex flex-col items-center py-6 text-center">
            <img
              src="/assets/bot-celebrate.png"
              alt=""
              className="mb-6 h-40 w-40 object-contain drop-shadow-[0_18px_32px_rgba(79,70,229,0.22)] sm:h-48 sm:w-48"
            />
            <h1 className="ios-display text-[30px] font-bold text-[#1A1A2E] sm:text-[36px]">
              Join the chaos
            </h1>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#6E6E73]">
              Make an account so we can save your big-brain moments and roast
              your blind spots later.
            </p>
          </div>

          <span />
        </section>

        {/* Right Form Pane */}
        <section className="flex flex-col justify-center bg-white p-8 sm:p-12 lg:p-14">
          <div className="mx-auto w-full max-w-md">
            <AuthForm label="Sign up" onSubmit={signup} />
            <p className="mt-6 text-center text-[14px] text-[#6E6E73]">
              Already have an account?{' '}
              <Link
                className="font-semibold text-[#4F46E5] hover:underline"
                to="/login"
              >
                Log in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
