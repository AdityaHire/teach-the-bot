import { Link, useParams } from 'react-router-dom'
import LogoutButton from '../components/LogoutButton.jsx'
import useFetch from '../hooks/useFetch.js'

export default function Result() {
  const { id } = useParams()
  const { data, loading, error } = useFetch(`/api/sessions/${id}`)

  if (loading) {
    return (
      <main className="app-page">
        <p className="loading-message">Loading result...</p>
      </main>
    )
  }
  if (error) {
    return (
      <main className="app-page">
        <p className="error-message" role="alert">
          {error}
        </p>
        <Link to="/history">Back to history</Link>
      </main>
    )
  }
  if (!data?.session) {
    return (
      <main className="app-page">
        <p className="error-message" role="alert">
          The server returned an invalid session.
        </p>
      </main>
    )
  }

  const { topic, result } = data.session

  return (
    <main className="app-page">
      <header className="page-topbar">
        <Link className="nav-link" to="/history">
          ← History
        </Link>
        <LogoutButton />
      </header>
      <h1 className="page-title">{topic}</h1>
      {!result ? (
        <p className="empty-state">
          End this session from the chat to see its score.
        </p>
      ) : (
        <>
          <section className="result-score" aria-label="Session score">
            <span>Score</span>
            <strong>{result.score} / 10</strong>
          </section>
          <div className="result-feedback">
            <section className="feedback-section">
              <h2>Strong points</h2>
              {result.strong.length === 0 ? (
                <p>No strengths recorded.</p>
              ) : (
                <ul>
                  {result.strong.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
            <section className="feedback-section">
              <h2>Gaps to revise</h2>
              {result.gaps.length === 0 ? (
                <p>No gaps recorded.</p>
              ) : (
                <ul>
                  {result.gaps.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
      <div className="footer-nav">
        <Link className="nav-link" to="/">
          Pick another topic
        </Link>
      </div>
    </main>
  )
}
