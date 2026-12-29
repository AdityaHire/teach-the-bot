import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import useScore from '../hooks/useScore.js'
import { request } from '../lib/request.js'

export default function Result() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { status, topic, persona, result, error } = useScore(id)
  const [restarting, setRestarting] = useState(false)
  const [restartError, setRestartError] = useState('')

  if (status === 'loading') {
    return (
      <AppHeader>
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-10">
          <div className="h-10 w-56 animate-pulse rounded-lg bg-zinc-200" />
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="h-44 animate-pulse rounded-xl border border-zinc-200 bg-[#fbfbfa]" />
            <div className="h-44 animate-pulse rounded-xl border border-zinc-200 bg-[#fbfbfa]" />
          </div>
        </main>
      </AppHeader>
    )
  }

  if (status === 'scoring') {
    return (
      <AppHeader>
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-10">
          <header className="border-b border-zinc-200 pb-6">
            <p className="font-mono text-xs tracking-wider text-zinc-500 uppercase">
              Mastery Scorecard
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-950">
              {topic || 'Evaluating session'}
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Scoring your explanation in the background. This page updates
              automatically.
            </p>
          </header>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="h-44 animate-pulse rounded-xl border border-zinc-200 bg-[#fbfbfa]" />
            <div className="h-44 animate-pulse rounded-xl border border-zinc-200 bg-[#fbfbfa]" />
          </div>
        </main>
      </AppHeader>
    )
  }

  if (status === 'failed') {
    return (
      <AppHeader>
        <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
          <p
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            Scoring failed. Please try another session.
          </p>
          <Link
            className="text-sm font-medium text-zinc-900 underline"
            to="/history"
          >
            Back to history
          </Link>
        </main>
      </AppHeader>
    )
  }

  if (error) {
    return (
      <AppHeader>
        <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
          <p
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
          <Link
            className="text-sm font-medium text-zinc-900 underline"
            to="/history"
          >
            Back to history
          </Link>
        </main>
      </AppHeader>
    )
  }

  const scorePct =
    result && typeof result.score === 'number'
      ? Math.min(100, Math.max(0, result.score * 10))
      : 0

  async function teachAgain() {
    if (!topic || restarting) return
    setRestarting(true)
    setRestartError('')
    try {
      const created = await request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, persona: persona || 'curious' }),
      })
      if (typeof created?.session?._id !== 'string') {
        throw new Error('The server returned an invalid session.')
      }
      navigate('/chat', {
        state: {
          topic,
          persona: persona || 'curious',
          sessionId: created.session._id,
        },
      })
    } catch (err) {
      setRestartError(
        err instanceof Error
          ? err.message
          : 'Could not start a new session. Please try again.',
      )
      setRestarting(false)
    }
  }

  return (
    <AppHeader>
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-7 px-6 py-10">
        <header className="flex flex-col justify-between gap-5 border-b border-zinc-200 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs tracking-wider text-zinc-500 uppercase">
              Mastery Scorecard
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-950">
              {topic}
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Clarity evaluation and blind spots surfaced during your lesson.
            </p>
          </div>
          {result && (
            <div
              className="min-w-[10rem] rounded-xl border border-zinc-200 bg-[#fbfbfa] px-5 py-3.5"
              aria-label="Session score"
            >
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-mono text-[11px] tracking-wider text-zinc-500 uppercase">
                  Score
                </span>
                <strong className="font-mono text-2xl font-semibold text-zinc-950 tabular-nums">
                  {result.score} / 10
                </strong>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-sm bg-zinc-200">
                <div
                  className="h-full rounded-sm bg-zinc-950 transition-all duration-200"
                  style={{ width: `${scorePct}%` }}
                />
              </div>
            </div>
          )}
        </header>

        {!result ? (
          <p className="text-sm text-zinc-600">
            End this session from the chat to see its score.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            <section className="rounded-xl border border-zinc-200 bg-[#fbfbfa] p-5">
              <h2 className="mb-3 text-base font-semibold text-zinc-950">
                What you taught well
              </h2>
              {result.strong.length === 0 ? (
                <p className="text-sm text-zinc-500">No strengths recorded.</p>
              ) : (
                <ul className="grid list-disc gap-2 pl-5 text-sm text-zinc-700">
                  {result.strong.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
            <section className="rounded-xl border border-zinc-200 bg-[#fbfbfa] p-5">
              <h2 className="mb-3 text-base font-semibold text-zinc-950">
                Blind spots to revisit
              </h2>
              {result.gaps.length === 0 ? (
                <p className="text-sm text-zinc-500">No gaps recorded.</p>
              ) : (
                <ul className="grid list-disc gap-2 pl-5 text-sm text-zinc-700">
                  {result.gaps.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}

        {restartError && (
          <p
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
            role="alert"
          >
            {restartError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4 border-t border-zinc-200 pt-5">
          {topic && (
            <button
              type="button"
              disabled={restarting}
              onClick={teachAgain}
              className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-zinc-50 transition-colors duration-150 hover:bg-zinc-800 disabled:opacity-40"
            >
              {restarting ? 'Starting...' : 'Teach this topic again'}
            </button>
          )}
          <Link
            className="text-sm font-medium text-zinc-700 underline underline-offset-4 hover:text-zinc-950"
            to="/history"
          >
            Back to session history
          </Link>
        </div>
      </main>
    </AppHeader>
  )
}
