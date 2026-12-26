import { useState } from 'react'
import { Link } from 'react-router-dom'
import LogoutButton from '../components/LogoutButton.jsx'
import TopicProgress from '../components/TopicProgress.jsx'
import useFetch from '../hooks/useFetch.js'

export default function History() {
  const [page, setPage] = useState(1)
  const { data, loading, error } = useFetch(`/api/sessions?page=${page}`)

  if (loading) {
    return (
      <main className="app-page">
        <p className="loading-message">Loading history...</p>
      </main>
    )
  }
  if (error) {
    return (
      <main className="app-page">
        <p className="error-message" role="alert">
          {error}
        </p>
      </main>
    )
  }
  if (!data || !Array.isArray(data.sessions)) {
    return (
      <main className="app-page">
        <p className="error-message" role="alert">
          The server returned invalid session history.
        </p>
      </main>
    )
  }

  return (
    <main className="app-page">
      <div className="page-heading">
        <div>
          <h1 className="page-title">Session history</h1>
          <p className="page-description">
            Review past sessions and track your topic progress.
          </p>
        </div>
        <LogoutButton />
      </div>
      <TopicProgress />
      <section className="history-section" aria-labelledby="history-title">
        <h2 id="history-title">Past sessions</h2>
        {data.sessions.length === 0 ? (
          <p className="empty-state">No sessions yet.</p>
        ) : (
          <ul className="session-list">
            {data.sessions.map((session) => (
              <li key={session._id}>
                <Link
                  className="session-link"
                  to={`/result/${session._id}`}
                >
                  <span>{session.topic}</span>
                  <span>
                    {typeof session.result?.score === 'number'
                      ? `${session.result.score} / 10`
                      : 'Not scored'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <div className="history-pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span>Page {page}</span>
        <button disabled={!data.hasMore} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </div>
      <Link to="/">Back to topics</Link>
    </main>
  )
}
