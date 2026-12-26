import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { request } from '../lib/request.js'
import LogoutButton from '../components/LogoutButton.jsx'
import UsageMeter from '../components/UsageMeter.jsx'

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
      <UsageMeter />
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
