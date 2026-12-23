import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiUrl } from '../lib/api.js'
import LogoutButton from '../components/LogoutButton.jsx'

const topics = ['Middleware', 'REST APIs', 'JWT', 'MongoDB']

export default function TopicPicker() {
  const navigate = useNavigate()
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')

  async function openChat(topic) {
    if (starting) return

    setStarting(true)
    setError('')

    try {
      const response = await fetch(apiUrl('/api/sessions'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      })
      const data = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Log in before choosing a topic.')
        }
        throw new Error(
          typeof data?.error === 'string'
            ? data.error
            : 'Could not start a chat. Please try again.',
        )
      }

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
      setStarting(false)
    }
  }

  return (
    <main className="app-page">
      <div className="page-heading">
        <h1 className="page-title">Pick a topic</h1>
        <div className="page-actions">
          <Link className="history-link" to="/history">
            My history
          </Link>
          <LogoutButton />
        </div>
      </div>
      <p className="page-description">
        Choose a topic and explain it to the bot.
      </p>
      <div className="topic-list">
        {topics.map((topic) => (
          <button
            key={topic}
            className="topic-button"
            type="button"
            disabled={starting}
            onClick={() => openChat(topic)}
          >
            {starting ? `Starting ${topic}...` : topic}
          </button>
        ))}
      </div>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
    </main>
  )
}
