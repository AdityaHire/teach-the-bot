import { Link } from 'react-router-dom'

export default function SiteFooter() {
  return (
    <footer className="border-t border-indigo-950/[0.06] bg-[#F4F5FF] px-6 py-4">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 text-[12px] text-[#6E6E73]">
        <span>Teach the Bot</span>
        <nav className="flex items-center gap-5" aria-label="Legal">
          <Link className="transition-colors hover:text-[#4F46E5]" to="/terms">
            Terms of Service
          </Link>
          <Link
            className="transition-colors hover:text-[#4F46E5]"
            to="/privacy"
          >
            Privacy Policy
          </Link>
        </nav>
      </div>
    </footer>
  )
}
