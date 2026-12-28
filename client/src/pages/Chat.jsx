import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { request } from '../lib/request.js'
import LogoutButton from '../components/LogoutButton.jsx'

export default function Chat() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const topic = state?.topic
  const sessionId = state?.sessionId
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [ending, setEnding] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    endRef.current?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'end',
    })
  }, [messages.length, loading])

  if (!topic || !sessionId) {
    return <Navigate to="/" replace />
  }

  async function send(event) {
    event.preventDefault()
    const text = input.trim()
    if (!text || loading || ending) return

    setLoading(true)
    setError('')

    try {
      const data = await request('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: text }),
      })
      if (typeof data?.reply !== 'string') {
        throw new Error('The server returned an invalid reply.')
      }

      setMessages((current) => [
        ...current,
        { role: 'user', content: text },
        { role: 'assistant', content: data.reply },
      ])
      window.dispatchEvent(new Event('usage-updated'))
      setInput('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'The request failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function endSession() {
    if (loading || ending || messages.length === 0) return

    setEnding(true)
    setError('')

    try {
      const data = await request('/api/chat/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })
      if (
        typeof data?.result?.score !== 'number' ||
        !Array.isArray(data.result.strong) ||
        !Array.isArray(data.result.gaps)
      ) {
        throw new Error('The server returned an invalid session result.')
      }

      navigate(`/result/${sessionId}`)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not score this session. Please try again.',
      )
    } finally {
      setEnding(false)
    }
  }

  return (
    <main className="app-page chat-page">
      <div className="chat-topbar">
        <button
          className="secondary-button"
          type="button"
          onClick={() => navigate('/')}
        >
          Back to topics
        </button>
        <LogoutButton />
      </div>
      <h1 className="page-title">Explain: {topic}</h1>
      <section
        className="conversation"
        aria-label="Conversation"
        aria-live="polite"
      >
        {messages.length === 0 && (
          <p className="empty-state">Start by explaining {topic}.</p>
        )}
        {messages.map((message, index) => (
          <article
            className={`message message-${message.role}`}
            key={`${message.role}-${index}`}
          >
            <strong className="message-role">
              {message.role === 'user' ? 'You' : 'Bot'}
            </strong>
            <p>{message.content}</p>
          </article>
        ))}
        {loading && (
          <div className="typing-indicator" aria-label="Bot is thinking">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
        )}
        <div ref={endRef} />
      </section>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      <div className="chat-dock">
        <form className="composer" onSubmit={send}>
          <label className="visually-hidden" htmlFor="chat-message">
            Your message
          </label>
          <input
            id="chat-message"
            type="text"
            value={input}
            maxLength={4000}
            placeholder="Write your explanation..."
            disabled={loading || ending}
            onChange={(event) => setInput(event.target.value)}
          />
          <button
            className="send-button"
            type="submit"
            disabled={loading || ending || !input.trim()}
          >
            Send
          </button>
        </form>
        <button
          className="secondary-button end-session-button"
          type="button"
          disabled={loading || ending || messages.length === 0}
          onClick={endSession}
        >
          {ending ? 'Scoring session…' : 'End session and see results'}
        </button>
      </div>
    </main>
  )
}
