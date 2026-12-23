import { Link } from 'react-router-dom'
import LogoutButton from '../components/LogoutButton.jsx'
import TopicProgress from '../components/TopicProgress.jsx'
import useFetch from '../hooks/useFetch.js'

export default function History() {
  const { data: sessions, loading, error } = useFetch('/api/sessions')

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
  if (!Array.isArray(sessions)) {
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
        {sessions.length === 0 ? (
          <p className="empty-state">No sessions yet.</p>
        ) : (
          <ul className="session-list">
            {sessions.map((session) => (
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
      <Link to="/">Back to topics</Link>
    </main>
  )
}
