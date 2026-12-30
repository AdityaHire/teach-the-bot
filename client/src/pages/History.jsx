import { motion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import TopicProgress from '../components/TopicProgress.jsx'
import useFetch from '../hooks/useFetch.js'
import { request } from '../lib/request.js'

const settleSpring = { type: 'spring', bounce: 0, duration: 0.35 }

export default function History() {
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)
  const [deletingId, setDeletingId] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const [clearingAll, setClearingAll] = useState(false)
  const [actionError, setActionError] = useState('')

  const { data, loading, error } = useFetch(
    `/api/sessions?page=${page}&r=${refreshKey}`,
  )

  async function deleteSession(sessionId) {
    if (deletingId || clearingAll) return
    setDeletingId(sessionId)
    setActionError('')

    try {
      await request(`/api/sessions/${sessionId}`, { method: 'DELETE' })
      if (data?.sessions?.length === 1 && page > 1) {
        setPage((current) => current - 1)
      }
      setRefreshKey((current) => current + 1)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Could not delete session. Please try again.',
      )
    } finally {
      setDeletingId('')
    }
  }

  async function clearAllHistory() {
    if (clearingAll || deletingId) return
    setClearingAll(true)
    setActionError('')

    try {
      await request('/api/sessions', { method: 'DELETE' })
      setConfirmClear(false)
      setPage(1)
      setRefreshKey((current) => current + 1)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Could not clear history. Please try again.',
      )
    } finally {
      setClearingAll(false)
    }
  }

  if (loading) {
    return (
      <AppHeader>
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-5 py-10 sm:px-8">
          <div className="h-9 w-48 animate-pulse rounded-xl bg-indigo-950/10" />
          <div className="grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
            <div className="ios-card h-64 animate-pulse rounded-[24px]" />
            <div className="ios-card h-64 animate-pulse rounded-[24px]" />
          </div>
        </main>
      </AppHeader>
    )
  }
  if (error) {
    return (
      <AppHeader>
        <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8">
          <p
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[14px] text-rose-600"
            role="alert"
          >
            {error}
          </p>
        </main>
      </AppHeader>
    )
  }
  if (!data || !Array.isArray(data.sessions)) {
    return (
      <AppHeader>
        <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8">
          <p
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[14px] text-rose-600"
            role="alert"
          >
            The server returned invalid session history.
          </p>
        </main>
      </AppHeader>
    )
  }

  return (
    <AppHeader>
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-5 py-8 sm:px-8 md:h-dvh md:min-h-0 md:overflow-hidden">
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={settleSpring}
          className="flex shrink-0 items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/icon-clock.png"
              alt=""
              className="h-11 w-11 shrink-0 rounded-2xl object-contain"
            />
            <div>
              <h1 className="ios-display text-[28px] font-bold text-[#1A1A2E] sm:text-[32px]">
                The receipts
              </h1>
              <p className="mt-0.5 text-[14px] text-[#6E6E73]">
                All your past teaching flexes and scorecards in one place.
              </p>
            </div>
          </div>
          <img
            src="/assets/illus-chart.png"
            alt=""
            className="hidden h-16 w-20 object-contain sm:block"
          />
        </motion.header>

        <div className="grid min-h-0 flex-1 items-start gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-stretch">
          <TopicProgress key={refreshKey} />

          <section
            className="ios-card flex min-h-0 flex-col rounded-[24px] p-5 sm:p-6"
            aria-labelledby="history-title"
          >
            <div className="mb-4 flex shrink-0 items-center justify-between gap-4">
              <h2
                id="history-title"
                className="text-[16px] font-semibold tracking-tight text-[#1A1A2E]"
              >
                Past lessons
              </h2>
              {data.sessions.length > 0 &&
                (confirmClear ? (
                  <div className="flex items-center gap-2">
                    <button
                      className="ios-pressable rounded-full bg-rose-600 px-3.5 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                      type="button"
                      disabled={clearingAll}
                      onClick={clearAllHistory}
                    >
                      {clearingAll ? 'Deleting...' : 'Confirm delete'}
                    </button>
                    <button
                      className="ios-pressable rounded-full bg-[#F4F5FF] px-3.5 py-1.5 text-[12px] font-medium text-[#1A1A2E] transition-colors hover:bg-[#EEF0FF]"
                      type="button"
                      disabled={clearingAll}
                      onClick={() => setConfirmClear(false)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    className="ios-pressable rounded-full bg-rose-50 px-3.5 py-1.5 text-[12px] font-medium text-rose-600 transition-colors hover:bg-rose-100"
                    type="button"
                    onClick={() => setConfirmClear(true)}
                  >
                    Nuke all
                  </button>
                ))}
            </div>

            {actionError && (
              <p
                className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-[13px] text-rose-600"
                role="alert"
              >
                {actionError}
              </p>
            )}

            {data.sessions.length === 0 ? (
              <p className="py-8 text-center text-[14px] text-[#6E6E73]">
                Empty! Go teach the bot something.
              </p>
            ) : (
              <ul className="no-scrollbar grid min-h-0 flex-1 content-start gap-2.5 overflow-y-auto">
                {data.sessions.map((session) => {
                  const score = session.result?.score
                  const hasScore = typeof score === 'number'
                  const badgeStyle = !hasScore
                    ? 'bg-[#F4F5FF] text-[#6E6E73]'
                    : score >= 7
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#FEF3C7] text-[#B45309]'

                  return (
                    <li
                      className="flex items-center gap-2 rounded-2xl border border-indigo-950/[0.06] bg-[#F8F9FF] p-1.5 transition-colors hover:bg-[#F2F4FF]"
                      key={session._id}
                    >
                      <Link
                        className="ios-pressable flex min-w-0 flex-1 items-center justify-between gap-3 px-2.5 py-2"
                        to={`/result/${session._id}`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src="/assets/icon-book.png"
                            alt=""
                            className="h-9 w-9 shrink-0 rounded-xl object-contain"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-semibold text-[#1A1A2E]">
                              {session.topic}
                            </p>
                            {session.createdAt && (
                              <p className="mt-0.5 text-[11px] text-[#8E8EA0]">
                                {new Date(session.createdAt).toLocaleDateString(
                                  undefined,
                                  {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  },
                                )}
                              </p>
                            )}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-semibold tabular-nums ${badgeStyle}`}
                        >
                          {hasScore ? `${score} / 10` : 'Not scored'}
                        </span>
                      </Link>
                      <button
                        className="ios-pressable mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8E8EA0] transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                        type="button"
                        aria-label={`Delete ${session.topic} session`}
                        disabled={Boolean(deletingId) || clearingAll}
                        onClick={() => deleteSession(session._id)}
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.9} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}

            <div className="mt-5 flex shrink-0 items-center justify-between border-t border-indigo-950/[0.06] pt-4 text-[13px] text-[#6E6E73] tabular-nums">
              <button
                className="ios-pressable rounded-full bg-[#F4F5FF] px-4 py-1.5 font-medium text-[#1A1A2E] transition-colors hover:bg-[#EEF0FF] disabled:cursor-not-allowed disabled:opacity-35"
                type="button"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>
              <span className="font-medium">Page {page}</span>
              <button
                className="ios-pressable rounded-full bg-[#F4F5FF] px-4 py-1.5 font-medium text-[#1A1A2E] transition-colors hover:bg-[#EEF0FF] disabled:cursor-not-allowed disabled:opacity-35"
                type="button"
                disabled={!data.hasMore}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          </section>
        </div>
      </main>
    </AppHeader>
  )
}
