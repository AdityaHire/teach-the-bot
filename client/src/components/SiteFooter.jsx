import { Link } from 'react-router-dom'

export default function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-[#f7f7f5] px-6 py-4">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 text-xs text-zinc-500">
        <span>Teach the Bot</span>
        <nav className="flex items-center gap-5" aria-label="Legal">
          <Link className="hover:text-zinc-900" to="/terms">
            Terms of Service
          </Link>
          <Link className="hover:text-zinc-900" to="/privacy">
            Privacy Policy
          </Link>
        </nav>
      </div>
    </footer>
  )
}
