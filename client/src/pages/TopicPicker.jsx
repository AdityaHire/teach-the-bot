import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import useFetch from '../hooks/useFetch.js'
import { request } from '../lib/request.js'

const personas = [
  {
    id: 'curious',
    name: 'Curious Beginner',
    trait: 'Asks why and probes underlying details',
  },
  {
    id: 'skeptic',
    name: 'Skeptical Student',
    trait: 'Challenges assumptions and asks for examples',
  },
  {
    id: 'sleepy',
    name: 'Concise Intern',
    trait: 'Keeps steps short and practical',
  },
]

export default function TopicPicker() {
  const navigate = useNavigate()
  const [topicInput, setTopicInput] = useState('')
  const [persona, setPersona] = useState('curious')
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const { data: historyData } = useFetch('/api/sessions?page=1')

  const recentSessions = Array.isArray(historyData?.sessions)
    ? historyData.sessions
        .filter((s) => s.topic)
        .reduce((acc, s) => {
          if (!acc.some((item) => item.topic === s.topic)) acc.push(s)
          return acc
        }, [])
        .slice(0, 4)
    : []

  async function launchSession(rawTopic) {
    const topic = rawTopic.trim()
    if (!topic || starting) return

    setStarting(true)
    setError('')

    try {
      const data = await request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, persona }),
      })
      if (typeof data?.session?._id !== 'string') {
        throw new Error('The server returned an invalid session.')
      }

      navigate('/chat', {
        state: { topic, persona, sessionId: data.session._id },
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not start a session. Please try again.',
      )
      setStarting(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    launchSession(topicInput)
  }

  return (
    <AppHeader>
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-6 py-10">
        <header className="mb-8 border-b border-zinc-200 pb-6">
          <p className="mb-2 font-mono text-xs tracking-wider text-zinc-500 uppercase">
            Feynman Method
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            Teach to verify what you know.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            You are the instructor. Explain any concept in plain language while
            an AI student asks targeted questions and revisits your past blind
            spots.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="grid gap-6">
          <div className="rounded-xl border border-zinc-200 bg-[#fbfbfa] p-5 transition-colors focus-within:border-zinc-400">
            <label
              className="mb-2 block font-mono text-xs tracking-wider text-zinc-500 uppercase"
              htmlFor="custom-topic-input"
            >
              Lesson subject
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                id="custom-topic-input"
                type="text"
                value={topicInput}
                maxLength={100}
                placeholder="What concept are you teaching? (e.g. React hooks, SQL joins, OAuth)"
                disabled={starting}
                onChange={(event) => setTopicInput(event.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-[#f7f7f5] px-3.5 py-2.5 text-base text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={starting || !topicInput.trim()}
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-zinc-950 px-5 py-2.5 text-sm font-medium text-zinc-50 transition-colors duration-150 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {starting ? 'Preparing room...' : 'Begin lesson'}
              </button>
            </div>
          </div>

          <fieldset className="grid gap-3">
            <legend className="mb-1 font-mono text-xs tracking-wider text-zinc-500 uppercase">
              Choose your student
            </legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {personas.map((option) => {
                const selected = persona === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    disabled={starting}
                    onClick={() => setPersona(option.id)}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors duration-150 ${
                      selected
                        ? 'border-zinc-950 bg-[#fbfbfa]'
                        : 'border-zinc-200 bg-[#f2f2ef] hover:border-zinc-300 hover:bg-[#fbfbfa]'
                    }`}
                  >
                    <span className="text-sm font-semibold text-zinc-950">
                      {option.name}
                    </span>
                    <span className="mt-1 text-xs leading-relaxed text-zinc-600">
                      {option.trait}
                    </span>
                  </button>
                )
              })}
            </div>
          </fieldset>
        </form>

        {recentSessions.length > 0 && (
          <section
            className="mt-8 border-t border-zinc-200 pt-6"
            aria-label="Recent lessons"
          >
            <p className="mb-3 font-mono text-xs tracking-wider text-zinc-500 uppercase">
              Revisit a previous lesson
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {recentSessions.map((session) => (
                <button
                  key={session._id}
                  type="button"
                  disabled={starting}
                  onClick={() => launchSession(session.topic)}
                  className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-[#fbfbfa] px-4 py-2.5 text-left text-sm transition-colors duration-150 hover:border-zinc-300 hover:bg-[#ededeb] disabled:opacity-50"
                >
                  <span className="truncate font-medium text-zinc-900">
                    {session.topic}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-zinc-500 tabular-nums">
                    {typeof session.result?.score === 'number'
                      ? `Last: ${session.result.score}/10`
                      : 'Resume'}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {error && (
          <p
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}
      </main>
    </AppHeader>
  )
}
