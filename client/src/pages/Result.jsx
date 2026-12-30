import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import useScore from '../hooks/useScore.js'
import { request } from '../lib/request.js'

const settleSpring = { type: 'spring', bounce: 0, duration: 0.4 }

export default function Result() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { status, topic, persona, result, error } = useScore(id)
  const [restarting, setRestarting] = useState(false)
  const [restartError, setRestartError] = useState('')

  if (status === 'loading') {
    return (
      <AppHeader>
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-5 py-10 sm:px-8">
          <div className="h-10 w-56 animate-pulse rounded-xl bg-indigo-950/10" />
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="ios-card h-44 animate-pulse rounded-[24px]" />
            <div className="ios-card h-44 animate-pulse rounded-[24px]" />
          </div>
        </main>
      </AppHeader>
    )
  }

  if (status === 'scoring') {
    return (
      <AppHeader>
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-5 py-10 sm:px-8">
          <header className="border-b border-indigo-950/[0.06] pb-6">
            <span className="inline-block rounded-full bg-[#EEF0FF] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#4F46E5] uppercase">
              Mastery Scorecard
            </span>
            <h1 className="ios-display mt-2.5 text-[30px] font-bold text-[#1A1A2E]">
              {topic || 'Evaluating session'}
            </h1>
            <p className="mt-1.5 text-[15px] text-[#6E6E73]">
              Scoring your explanation in the background. This page updates
              automatically.
            </p>
          </header>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="ios-card h-44 animate-pulse rounded-[24px]" />
            <div className="ios-card h-44 animate-pulse rounded-[24px]" />
          </div>
        </main>
      </AppHeader>
    )
  }

  if (status === 'failed') {
    return (
      <AppHeader>
        <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8">
          <p
            className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[14px] text-rose-600"
            role="alert"
          >
            Scoring failed. Please try another session.
          </p>
          <Link
            className="text-[14px] font-semibold text-[#4F46E5] hover:underline"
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
        <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8">
          <p
            className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[14px] text-rose-600"
            role="alert"
          >
            {error}
          </p>
          <Link
            className="text-[14px] font-semibold text-[#4F46E5] hover:underline"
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
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-7 px-5 py-10 sm:px-8">
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={settleSpring}
          className="flex flex-col justify-between gap-5 border-b border-indigo-950/[0.06] pb-6 sm:flex-row sm:items-center"
        >
          <div>
            <span className="inline-block rounded-full bg-[#EEF0FF] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#4F46E5] uppercase">
              Report Card
            </span>
            <h1 className="ios-display mt-2.5 text-[30px] font-bold text-[#1A1A2E] sm:text-[36px]">
              {topic}
            </h1>
            <p className="mt-1.5 text-[15px] text-[#6E6E73]">
              Here’s what you nailed and where the bot caught you bluffing.
            </p>
          </div>
          {result && (
            <div className="flex items-center gap-4">
              <img
                src={
                  result.score >= 7
                    ? '/assets/bot-trophy.png'
                    : '/assets/bot-reading.png'
                }
                alt=""
                className="hidden h-24 w-24 shrink-0 object-contain drop-shadow-[0_10px_20px_rgba(79,70,229,0.18)] sm:block"
              />
              <div
                className="ios-card min-w-[11rem] rounded-[22px] px-5 py-4"
                aria-label="Session score"
              >
                <p className="text-[11px] font-semibold tracking-wide text-[#6E6E73] uppercase">
                  Score
                </p>
                <strong className="mt-0.5 block text-[28px] font-bold tracking-tight text-[#1A1A2E] tabular-nums">
                  {result.score}{' '}
                  <span className="text-[15px] font-medium text-[#8E8EA0]">
                    / 10
                  </span>
                </strong>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF0FF]">
                  <motion.div
                    className="h-full rounded-full bg-[#4F46E5]"
                    initial={{ width: 0 }}
                    animate={{ width: `${scorePct}%` }}
                    transition={{ type: 'spring', bounce: 0, duration: 0.55 }}
                  />
                </div>
              </div>
            </div>
          )}
        </motion.header>

        {!result ? (
          <p className="text-[15px] text-[#6E6E73]">
            End this session from the chat to see its score.
          </p>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...settleSpring, delay: 0.05 }}
            className="grid gap-5 sm:grid-cols-2"
          >
            <section className="ios-card rounded-[24px] p-6">
              <div className="mb-3.5 flex items-center gap-2.5">
                <img
                  src="/assets/icon-check.png"
                  alt=""
                  className="h-8 w-8 shrink-0 rounded-xl object-contain"
                />
                <h2 className="text-[16px] font-semibold text-[#1A1A2E]">
                  Stuff you nailed
                </h2>
              </div>
              {result.strong.length === 0 ? (
                <p className="text-[14px] text-[#8E8EA0]">
                  Oof, nothing recorded here yet.
                </p>
              ) : (
                <ul className="grid list-disc gap-2.5 pl-5 text-[14px] leading-relaxed text-[#4B5563]">
                  {result.strong.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
            <section className="ios-card rounded-[24px] p-6">
              <div className="mb-3.5 flex items-center gap-2.5">
                <img
                  src="/assets/icon-bulb.png"
                  alt=""
                  className="h-8 w-8 shrink-0 rounded-xl object-contain"
                />
                <h2 className="text-[16px] font-semibold text-[#1A1A2E]">
                  Where you got fuzzy
                </h2>
              </div>
              {result.gaps.length === 0 ? (
                <p className="text-[14px] text-[#8E8EA0]">
                  Zero gaps! Show-off.
                </p>
              ) : (
                <ul className="grid list-disc gap-2.5 pl-5 text-[14px] leading-relaxed text-[#4B5563]">
                  {result.gaps.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          </motion.div>
        )}

        {restartError && (
          <p
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[14px] text-rose-600"
            role="alert"
          >
            {restartError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3.5 pt-2">
          {topic && (
            <button
              type="button"
              disabled={restarting}
              onClick={teachAgain}
              className="indigo-btn ios-pressable inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-40"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={2.1} />
              <span>{restarting ? 'Warming up...' : 'Run it back'}</span>
            </button>
          )}
          <Link
            className="ios-pressable inline-flex items-center gap-2 rounded-full border border-indigo-950/10 bg-white px-5 py-2.5 text-[14px] font-medium text-[#1A1A2E] transition-colors hover:bg-[#F4F5FF]"
            to="/history"
          >
            <img
              src="/assets/icon-clock.png"
              alt=""
              className="h-4.5 w-4.5 rounded object-contain"
            />
            <span>All receipts</span>
          </Link>
        </div>
      </main>
    </AppHeader>
  )
}
