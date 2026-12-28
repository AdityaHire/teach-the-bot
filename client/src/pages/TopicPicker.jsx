import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { request } from '../lib/request.js'
import LogoutButton from '../components/LogoutButton.jsx'
import UsageMeter from '../components/UsageMeter.jsx'

const topics = [
  { name: 'Middleware', subtitle: 'Request pipeline & next()' },
  { name: 'REST APIs', subtitle: 'Resources, verbs & status codes' },
  { name: 'JWT', subtitle: 'Stateless tokens & signing' },
  { name: 'MongoDB', subtitle: 'Documents, queries & indexes' },
]

export default function TopicPicker() {
  const navigate = useNavigate()
  const [startingTopic, setStartingTopic] = useState('')
  const [error, setError] = useState('')

  async function openChat(topic) {
    if (startingTopic) return

    setStartingTopic(topic)
    setError('')

    try {
      const data = await request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      })
      if (typeof data?.session?._id !== 'string') {
        throw new Error('The server returned an invalid session.')
      }

      navigate('/chat', {
        state: { topic, sessionId: data.session._id },
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not start a chat. Please try again.',
      )
      setStartingTopic('')
    }
  }

  return (
    <main className="app-page">
      <header className="page-topbar">
        <span className="nav-link" aria-current="page">
          Teach the Bot
        </span>
        <div className="page-actions">
          <Link className="history-link" to="/history">
            My history
          </Link>
          <LogoutButton />
        </div>
      </header>
      <h1 className="page-title">Pick a topic</h1>
      <p className="page-description">
        Choose a concept and explain it in your own words. The bot will ask
        follow-up questions based on what you covered—and what was unclear last
        time.
      </p>
      <UsageMeter />
      <div className="topic-list">
        {topics.map(({ name, subtitle }) => {
          const isStarting = startingTopic === name
          return (
            <button
              key={name}
              className="topic-button"
              type="button"
              disabled={Boolean(startingTopic)}
              onClick={() => openChat(name)}
            >
              <span>
                <span>{isStarting ? `Starting ${name}…` : name}</span>
                <span className="topic-button-meta">{subtitle}</span>
              </span>
              <span className="topic-button-arrow" aria-hidden="true">
                →
              </span>
            </button>
          )
        })}
      </div>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
    </main>
  )
}
