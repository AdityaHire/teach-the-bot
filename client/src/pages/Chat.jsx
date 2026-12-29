import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import { request } from '../lib/request.js'

const personaNames = {
  curious: 'Curious Beginner',
  skeptic: 'Skeptical Student',
  sleepy: 'Concise Intern',
}

export default function Chat() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const topic = state?.topic
  const persona = state?.persona ?? 'curious'
  const sessionId = state?.sessionId
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [ending, setEnding] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' })
  }, [messages.length, loading])

  if (!topic || !sessionId) {
    return <Navigate to="/" replace />
  }

  const turns = Math.floor(messages.length / 2)
  const wordsTaught = messages
    .filter((m) => m.role === 'user')
    .reduce(
      (sum, m) => sum + m.content.trim().split(/\s+/).filter(Boolean).length,
      0,
    )

  async function send(event) {
    event.preventDefault()
    const text = input.trim()
    if (!text || loading || ending) return

    setLoading(true)
    setError('')

    try {
      const data = await request('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: text }),
      })
      if (typeof data?.reply !== 'string') {
        throw new Error('The server returned an invalid reply.')
      }

      setMessages((current) => [
        ...current,
        { role: 'user', content: text },
        { role: 'assistant', content: data.reply },
      ])
      window.dispatchEvent(new Event('usage-updated'))
      setInput('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'The request failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function endSession() {
    if (loading || ending || messages.length === 0) return

    setEnding(true)
    setError('')

    try {
      await request('/api/chat/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })

      navigate(`/result/${sessionId}`)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not score this session. Please try again.',
      )
    } finally {
      setEnding(false)
    }
  }

  return (
    <AppHeader>
      <main className="grid min-h-screen flex-1 bg-[#f7f7f5] lg:grid-cols-[minmax(0,1fr)_18rem]">
        {/* Left/Main Teaching Dialogue */}
        <div className="flex min-w-0 flex-col border-zinc-200 lg:border-r">
          <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-zinc-200 bg-[#f7f7f5] px-5 py-3.5 sm:px-8">
            <div>
              <span className="block font-mono text-[11px] tracking-wider text-zinc-500 uppercase">
                Lesson in progress
              </span>
              <h1 className="text-base font-semibold tracking-tight text-zinc-950">
                {topic}
              </h1>
            </div>
            <div className="flex items-center gap-2 lg:hidden">
              <button
                className="rounded-lg border border-zinc-200 bg-[#fbfbfa] px-3 py-1.5 text-xs font-medium text-zinc-800"
                type="button"
                onClick={() => navigate('/')}
              >
                Exit
              </button>
              <button
                className="rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-50 disabled:opacity-40"
                type="button"
                disabled={loading || ending || messages.length === 0}
                onClick={endSession}
              >
                {ending ? 'Scoring...' : 'End & score'}
              </button>
            </div>
          </header>

          <section
            className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-5 py-8"
            aria-label="Lesson dialogue"
            aria-live="polite"
          >
            {messages.length === 0 && (
              <div className="my-auto rounded-xl border border-zinc-200 bg-[#fbfbfa] p-6">
                <p className="font-mono text-xs tracking-wider text-zinc-500 uppercase">
                  Opening prompt
                </p>
                <h2 className="mt-1.5 text-lg font-semibold text-zinc-950">
                  Teach {topic} to your {personaNames[persona] || 'Student'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  Start with the core idea in simple terms. Your student will
                  only ask follow-up questions to test clarity—never lecture.
                </p>
              </div>
            )}

            {messages.map((message, index) => (
              <article
                key={`${message.role}-${index}`}
                className={
                  message.role === 'user'
                    ? 'rounded-xl border border-zinc-200 bg-[#fbfbfa] p-4'
                    : 'ml-4 border-l-2 border-zinc-950 pl-4 sm:ml-8'
                }
              >
                <span className="mb-1.5 block font-mono text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
                  {message.role === 'user'
                    ? 'Your explanation'
                    : `${personaNames[persona] || 'Student'} asks`}
                </span>
                <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-zinc-900">
                  {message.content}
                </p>
              </article>
            ))}

            {loading && (
              <p className="ml-4 text-xs text-zinc-500 sm:ml-8">
                Student is formulating a question...
              </p>
            )}
            <div ref={endRef} />
          </section>

          <div className="sticky bottom-0 z-20 border-t border-zinc-200 bg-[#f7f7f5] px-5 py-4">
            <div className="mx-auto w-full max-w-2xl">
              {error && (
                <p
                  className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700"
                  role="alert"
                >
                  {error}
                </p>
              )}
              <form
                className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-[#fbfbfa] p-2 transition-colors focus-within:border-zinc-400"
                onSubmit={send}
              >
                <label className="sr-only" htmlFor="chat-message">
                  Your explanation
                </label>
                <input
                  id="chat-message"
                  className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none sm:text-base"
                  type="text"
                  value={input}
                  maxLength={4000}
                  placeholder={`Explain ${topic}...`}
                  disabled={loading || ending}
                  onChange={(event) => setInput(event.target.value)}
                />
                <button
                  className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-zinc-50 transition-colors duration-150 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                  type="submit"
                  disabled={loading || ending || !input.trim()}
                >
                  Teach
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Right Diagnostic Rail */}
        <aside
          className="hidden flex-col justify-between bg-[#f2f2ef] p-6 lg:flex"
          aria-label="Lesson telemetry"
        >
          <div className="grid gap-5">
            <div>
              <p className="font-mono text-[11px] tracking-wider text-zinc-500 uppercase">
                Student
              </p>
              <p className="mt-1 text-sm font-semibold text-zinc-950">
                {personaNames[persona] || 'Curious Beginner'}
              </p>
            </div>
            <div className="border-t border-zinc-200 pt-4">
              <p className="font-mono text-[11px] tracking-wider text-zinc-500 uppercase">
                Words taught
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-zinc-950 tabular-nums">
                {wordsTaught}
              </p>
            </div>
            <div className="border-t border-zinc-200 pt-4">
              <p className="font-mono text-[11px] tracking-wider text-zinc-500 uppercase">
                Inquiry turns
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-zinc-950 tabular-nums">
                {turns}
              </p>
            </div>
            <div className="border-t border-zinc-200 pt-4">
              <p className="font-mono text-[11px] tracking-wider text-zinc-500 uppercase">
                Evaluation status
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                {turns === 0
                  ? 'Explain your first concept to unlock scoring.'
                  : 'Ready to evaluate your clarity and surface any gaps.'}
              </p>
            </div>
          </div>

          <div className="grid gap-2.5 border-t border-zinc-200 pt-5">
            <button
              className="w-full rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-medium text-zinc-50 transition-colors duration-150 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              type="button"
              disabled={loading || ending || messages.length === 0}
              onClick={endSession}
            >
              {ending ? 'Scoring lesson...' : 'End lesson & score'}
            </button>
            <button
              className="w-full rounded-lg border border-zinc-200 bg-[#fbfbfa] px-4 py-2 text-sm font-medium text-zinc-800 transition-colors duration-150 hover:border-zinc-300 hover:bg-[#ededeb]"
              type="button"
              onClick={() => navigate('/')}
            >
              Change subject
            </button>
          </div>
        </aside>
      </main>
    </AppHeader>
  )
}
