import { Link, useLocation } from 'react-router-dom'
import LogoutButton from './LogoutButton.jsx'
import UsageMeter from './UsageMeter.jsx'

export default function AppHeader({ children }) {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#f7f7f5] md:flex-row">
      <aside
        className="sticky top-0 z-30 flex w-full shrink-0 flex-row items-center justify-between gap-3 border-b border-zinc-200 bg-[#f2f2ef] px-4 py-3 md:h-screen md:w-60 md:flex-col md:items-stretch md:border-r md:border-b-0 md:px-3.5 md:py-5"
        aria-label="Workspace navigation"
      >
        <div className="flex flex-row items-center gap-4 md:flex-col md:items-stretch md:gap-6">
          <Link
            className="flex items-center justify-between rounded-lg px-2 py-1 text-[15px] font-semibold tracking-tight text-zinc-950"
            to="/"
          >
            <span>Teach the Bot</span>
          </Link>

          <nav
            className="flex flex-row items-center gap-1 md:flex-col md:items-stretch"
            aria-label="Primary"
          >
            <Link
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                pathname === '/'
                  ? 'bg-[#e6e6e2] text-zinc-950'
                  : 'text-zinc-600 hover:bg-[#eaeaeb] hover:text-zinc-950'
              }`}
              to="/"
              aria-current={pathname === '/' ? 'page' : undefined}
            >
              Studio
            </Link>
            <Link
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                pathname === '/history'
                  ? 'bg-[#e6e6e2] text-zinc-950'
                  : 'text-zinc-600 hover:bg-[#eaeaeb] hover:text-zinc-950'
              }`}
              to="/history"
              aria-current={pathname === '/history' ? 'page' : undefined}
            >
              History
            </Link>
          </nav>
        </div>

        <div className="flex flex-row items-center gap-3 md:flex-col md:items-stretch md:gap-3 md:border-t md:border-zinc-200 md:pt-4">
          <div className="hidden md:block">
            <UsageMeter />
          </div>
          <LogoutButton />
          <div className="hidden gap-4 px-2 text-xs text-zinc-500 md:flex">
            <Link className="hover:text-zinc-900" to="/terms">
              Terms
            </Link>
            <Link className="hover:text-zinc-900" to="/privacy">
              Privacy
            </Link>
          </div>
        </div>
      </aside>
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {children}
      </div>
    </div>
  )
}
