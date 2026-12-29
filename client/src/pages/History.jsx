import { useState } from 'react'
import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import TopicProgress from '../components/TopicProgress.jsx'
import useFetch from '../hooks/useFetch.js'
import { request } from '../lib/request.js'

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
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-10">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-zinc-200" />
          <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <div className="h-44 animate-pulse rounded-xl border border-zinc-200 bg-[#fbfbfa]" />
            <div className="h-64 animate-pulse rounded-xl border border-zinc-200 bg-[#fbfbfa]" />
          </div>
        </main>
      </AppHeader>
    )
  }
  if (error) {
    return (
      <AppHeader>
        <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
          <p
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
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
        <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
          <p
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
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
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-10">
        <header>
          <p className="font-mono text-xs tracking-wider text-zinc-500 uppercase">
            Progress
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-950">
            Session history
          </h1>
          <p className="mt-1.5 text-sm text-zinc-600">
            Review past sessions and track your average score by topic.
          </p>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <TopicProgress key={refreshKey} />

          <section
            className="rounded-xl border border-zinc-200 bg-[#fbfbfa] p-5"
            aria-labelledby="history-title"
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2
                id="history-title"
                className="text-base font-semibold text-zinc-950"
              >
                Past sessions
              </h2>
              {data.sessions.length > 0 &&
                (confirmClear ? (
                  <div className="flex items-center gap-2">
                    <button
                      className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                      type="button"
                      disabled={clearingAll}
                      onClick={clearAllHistory}
                    >
                      {clearingAll ? 'Deleting...' : 'Confirm delete all'}
                    </button>
                    <button
                      className="rounded-lg border border-zinc-200 bg-[#f7f7f5] px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-[#ededeb]"
                      type="button"
                      disabled={clearingAll}
                      onClick={() => setConfirmClear(false)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    className="rounded-lg border border-zinc-200 bg-[#f7f7f5] px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-red-300 hover:text-red-700"
                    type="button"
                    onClick={() => setConfirmClear(true)}
                  >
                    Delete history
                  </button>
                ))}
            </div>

            {actionError && (
              <p
                className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-red-700"
                role="alert"
              >
                {actionError}
              </p>
            )}

            {data.sessions.length === 0 ? (
              <p className="py-4 text-sm text-zinc-500">No sessions yet.</p>
            ) : (
              <ul className="grid gap-2">
                {data.sessions.map((session) => (
                  <li className="flex items-stretch gap-2" key={session._id}>
                    <Link
                      className="flex min-w-0 flex-1 items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-[#f7f7f5] px-4 py-3 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-[#ededeb]"
                      to={`/result/${session._id}`}
                    >
                      <span className="truncate">{session.topic}</span>
                      <span className="shrink-0 font-mono text-xs text-zinc-500 tabular-nums">
                        {typeof session.result?.score === 'number'
                          ? `${session.result.score} / 10`
                          : 'Not scored'}
                      </span>
                    </Link>
                    <button
                      className="rounded-lg border border-zinc-200 bg-[#f7f7f5] px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      type="button"
                      aria-label={`Delete ${session.topic} session`}
                      disabled={Boolean(deletingId) || clearingAll}
                      onClick={() => deleteSession(session._id)}
                    >
                      {deletingId === session._id ? '...' : 'Delete'}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-4 font-mono text-xs text-zinc-500 tabular-nums">
              <button
                className="rounded-lg border border-zinc-200 bg-[#f7f7f5] px-3 py-1.5 text-zinc-800 transition-colors hover:bg-[#ededeb] disabled:cursor-not-allowed disabled:opacity-40"
                type="button"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>
              <span>Page {page}</span>
              <button
                className="rounded-lg border border-zinc-200 bg-[#f7f7f5] px-3 py-1.5 text-zinc-800 transition-colors hover:bg-[#ededeb] disabled:cursor-not-allowed disabled:opacity-40"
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
