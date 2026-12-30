import { LayoutGroup, motion } from 'framer-motion'
import { Clock, Home } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import LogoutButton from './LogoutButton.jsx'
import UsageMeter from './UsageMeter.jsx'

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/history', label: 'History', icon: Clock },
]

const springTransition = { type: 'spring', bounce: 0, duration: 0.35 }

export default function AppHeader({ children }) {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const isChatRoute = pathname.startsWith('/chat')
  const isHistoryRoute = pathname.startsWith('/history')
  const userInitial = (user?.email?.[0] || 'U').toUpperCase()

  return (
    <div
      className={`app-canvas-bg flex w-full flex-col md:flex-row ${
        isChatRoute
          ? 'h-dvh overflow-hidden'
          : isHistoryRoute
            ? 'min-h-screen md:h-dvh md:overflow-hidden'
            : 'min-h-screen'
      }`}
    >
      {/* Deep Navy Desktop Sidebar */}
      <aside
        className="sticky top-0 z-30 hidden h-screen w-60 shrink-0 flex-col justify-between bg-[#1B1C36] px-4 py-6 text-white md:flex"
        aria-label="Workspace navigation"
      >
        <div className="flex flex-col gap-7">
          <Link
            className="ios-pressable flex items-center gap-2.5 px-2 text-[17px] font-bold tracking-tight text-white"
            to="/"
          >
            <img
              src="/favicon.svg"
              alt=""
              className="h-8 w-8 shrink-0 rounded-lg"
            />
            <span>Teach the Bot</span>
          </Link>

          <LayoutGroup id="desktop-nav">
            <nav className="flex flex-col gap-1.5" aria-label="Primary">
              {navItems.map(({ to, label, icon: Icon }) => {
                const active = pathname === to
                return (
                  <Link
                    key={to}
                    to={to}
                    aria-current={active ? 'page' : undefined}
                    className={`ios-pressable relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-colors duration-150 ${
                      active
                        ? 'text-white'
                        : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="sidebar-nav-pill"
                        transition={springTransition}
                        className="indigo-btn absolute inset-0 rounded-xl"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4" strokeWidth={2} />
                    <span className="relative z-10">{label}</span>
                  </Link>
                )
              })}
            </nav>
          </LayoutGroup>
        </div>

        <div className="flex flex-col gap-3.5 border-t border-white/10 pt-4">
          <UsageMeter />
          <LogoutButton />
        </div>
      </aside>

      {/* Mobile Top Bar */}
      {!isChatRoute && (
        <header className="sticky top-0 z-30 flex items-center justify-between bg-[#1B1C36] px-4 py-3 text-white md:hidden">
          <Link
            className="ios-pressable flex items-center gap-2 text-[16px] font-bold tracking-tight text-white"
            to="/"
          >
            <img
              src="/favicon.svg"
              alt=""
              className="h-7 w-7 shrink-0 rounded-lg"
            />
            <span>Teach the Bot</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <LogoutButton compact />
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4F46E5] text-[13px] font-semibold text-white">
              {userInitial}
            </span>
          </div>
        </header>
      )}

      {/* Main Content Viewport */}
      <div
        className={`relative flex min-w-0 flex-1 flex-col ${
          isChatRoute
            ? 'h-dvh min-h-0 overflow-hidden'
            : isHistoryRoute
              ? 'min-h-screen pb-24 md:h-dvh md:min-h-0 md:overflow-hidden md:pb-0'
              : 'min-h-screen pb-24 md:pb-0'
        }`}
      >
        {/* Top-right User Avatar on Desktop (non-chat routes) */}
        {!isChatRoute && (
          <div className="pointer-events-none absolute top-5 right-6 z-20 hidden md:block">
            <div
              title={user?.email || 'Account'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4F46E5] text-[14px] font-semibold text-white shadow-[0_4px_12px_rgba(79,70,229,0.28)]"
            >
              {userInitial}
            </div>
          </div>
        )}
        {children}
      </div>

      {/* Mobile Floating Frosted Tab Bar */}
      {!isChatRoute && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 md:hidden">
          <LayoutGroup id="mobile-nav">
            <nav
              aria-label="Mobile navigation"
              className="ios-glass-pill pointer-events-auto flex items-center gap-1 rounded-full border border-indigo-950/[0.08] p-1.5"
            >
              {navItems.map(({ to, label, icon: Icon }) => {
                const active = pathname === to
                return (
                  <Link
                    key={to}
                    to={to}
                    aria-current={active ? 'page' : undefined}
                    className={`ios-pressable relative flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${
                      active ? 'text-[#4F46E5]' : 'text-[#6E6E73]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="mobile-tab-pill"
                        transition={springTransition}
                        className="absolute inset-0 rounded-full bg-[#EEF0FF]"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4" strokeWidth={2} />
                    <span className="relative z-10">{label}</span>
                  </Link>
                )
              })}
            </nav>
          </LayoutGroup>
        </div>
      )}
    </div>
  )
}
