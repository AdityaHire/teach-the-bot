import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { ArrowRight, ChevronRight, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import useFetch from '../hooks/useFetch.js'
import { request } from '../lib/request.js'

const springSettle = { type: 'spring', bounce: 0, duration: 0.35 }
const modalSpring = { type: 'spring', bounce: 0.08, duration: 0.34 }

const featureCards = [
  {
    title: 'Dumb it down',
    description:
      'Explain it in plain English. No fancy buzzwords to hide behind.',
    icon: '/assets/icon-book.png',
  },
  {
    title: 'Survive the grilling',
    description:
      'The bot asks awkward "wait, why?" questions to see if you actually get it.',
    icon: '/assets/icon-chat.png',
  },
  {
    title: 'Get judged (gently)',
    description:
      'Earn a score out of 10 and see where your brain took a little nap.',
    icon: '/assets/icon-chart.png',
  },
  {
    title: 'It holds grudges',
    description:
      'Come back later and it remembers every single thing you messed up.',
    icon: '/assets/icon-refresh.png',
  },
]

const difficulties = [
  { id: 'Chill', persona: 'sleepy', dot: 'bg-[#10B981]' },
  { id: 'Curious', persona: 'curious', dot: 'bg-[#3B82F6]' },
  { id: 'Ruthless', persona: 'skeptic', dot: 'bg-[#7C3AED]' },
]

const starterTopics = ['React Hooks', 'SQL Joins', 'OAuth 2.0']

export default function TopicPicker() {
  const navigate = useNavigate()
  const [modalOpen, setModalOpen] = useState(false)
  const [topicInput, setTopicInput] = useState('')
  const [difficulty, setDifficulty] = useState('Chill')
  const [starting, setStarting] = useState(false)
  const [resumingId, setResumingId] = useState('')
  const [error, setError] = useState('')
  const { data: historyData } = useFetch('/api/sessions?page=1')

  const recentSessions = Array.isArray(historyData?.sessions)
    ? historyData.sessions
        .filter((s) => s.topic)
        .reduce((acc, s) => {
          if (!acc.some((item) => item.topic === s.topic)) acc.push(s)
          return acc
        }, [])
        .slice(0, 2)
    : []

  useEffect(() => {
    if (!modalOpen) return
    function onKeyDown(e) {
      if (e.key === 'Escape' && !starting) {
        setModalOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [modalOpen, starting])

  const selectedDifficulty =
    difficulties.find((d) => d.id === difficulty) ?? difficulties[0]

  async function startSession(rawTopic, personaOverride) {
    const topic = rawTopic.trim()
    if (!topic || starting) return

    setStarting(true)
    setError('')
    const persona = personaOverride || selectedDifficulty.persona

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

  async function resumeTopic(session) {
    if (resumingId || starting) return
    setResumingId(session._id)
    setError('')
    try {
      const data = await request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: session.topic,
          persona: session.persona || 'curious',
        }),
      })
      if (typeof data?.session?._id !== 'string') {
        throw new Error('The server returned an invalid session.')
      }
      navigate('/chat', {
        state: {
          topic: session.topic,
          persona: session.persona || 'curious',
          sessionId: data.session._id,
        },
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not start a session. Please try again.',
      )
      setResumingId('')
    }
  }

  return (
    <AppHeader>
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-5 py-6 sm:px-8 md:h-dvh md:overflow-hidden">
        {/* Hero Card */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={springSettle}
          className="ios-card relative overflow-hidden rounded-[26px] p-6 sm:p-7"
        >
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="max-w-lg">
              <h1 className="ios-display text-[28px] font-bold text-[#1A1A2E] sm:text-[34px]">
                School the <span className="text-[#4F46E5]">bot</span>. Look
                smart.
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-[#6E6E73] sm:text-[15px]">
                Explain anything like you’re talking to a golden retriever with
                Wi-Fi. It’ll ask sneaky follow-ups and expose what you’re
                faking.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setModalOpen(true)
                  }}
                  className="indigo-btn ios-pressable inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[15px] font-semibold text-white transition-opacity hover:opacity-95"
                >
                  <span>Let’s Go</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2.3} />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/history')}
                  className="ios-pressable inline-flex items-center gap-2 rounded-full border border-indigo-950/10 bg-white px-5 py-2.5 text-[14px] font-medium text-[#1A1A2E] transition-colors hover:bg-[#F4F5FF]"
                >
                  <span>Old receipts</span>
                </button>
              </div>
            </div>

            <div className="hidden shrink-0 items-center justify-center sm:flex">
              <img
                src="/assets/illus-target.png"
                alt=""
                className="h-36 w-36 object-contain drop-shadow-[0_14px_24px_rgba(79,70,229,0.18)] lg:h-40 lg:w-40"
              />
            </div>
          </div>
        </motion.section>

        {/* 2x2 Feature Cards Grid */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...springSettle, delay: 0.04 }}
          className="mt-4 grid gap-3.5 sm:grid-cols-2"
          aria-label="How Teach the Bot works"
        >
          {featureCards.map(({ title, description, icon }) => (
            <div
              key={title}
              className="ios-card flex items-start gap-3.5 rounded-[22px] p-4 sm:p-5"
            >
              <img
                src={icon}
                alt=""
                className="h-11 w-11 shrink-0 rounded-xl object-contain"
              />
              <div className="min-w-0">
                <h2 className="text-[15px] font-semibold text-[#1A1A2E]">
                  {title}
                </h2>
                <p className="mt-0.5 text-[13px] leading-relaxed text-[#6E6E73]">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </motion.section>

        {/* Recent Topics Strip (if any) */}
        {recentSessions.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...springSettle, delay: 0.08 }}
            className="mt-4"
            aria-label="Recent lessons"
          >
            <div className="ios-card flex flex-col gap-2 rounded-[20px] p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <span className="px-1 text-[12px] font-semibold tracking-wide text-[#6E6E73] uppercase">
                Run it back
              </span>
              <div className="flex flex-wrap gap-2">
                {recentSessions.map((session) => (
                  <button
                    key={session._id}
                    type="button"
                    disabled={Boolean(resumingId)}
                    onClick={() => resumeTopic(session)}
                    className="ios-pressable inline-flex items-center gap-1.5 rounded-full bg-[#F4F5FF] px-3.5 py-1.5 text-[13px] font-medium text-[#1A1A2E] ring-1 ring-indigo-950/[0.06] transition-colors hover:bg-[#EEF0FF] disabled:opacity-50"
                  >
                    <span className="max-w-[12rem] truncate">
                      {session.topic}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-[#4F46E5]" />
                  </button>
                ))}
              </div>
            </div>
          </motion.section>
        )}

        {error && !modalOpen && (
          <p
            className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-[14px] text-rose-600"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* New Lesson Popup Modal */}
        <AnimatePresence>
          {modalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => !starting && setModalOpen(false)}
                className="fixed inset-0 bg-[#1B1C36]/35 backdrop-blur-[6px]"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={modalSpring}
                role="dialog"
                aria-modal="true"
                aria-labelledby="start-lesson-title"
                className="relative z-10 w-full max-w-md rounded-[28px] bg-white p-7 shadow-[0_24px_60px_rgba(30,30,56,0.22)] ring-1 ring-indigo-950/[0.08] sm:p-8"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src="/assets/icon-book.png"
                      alt=""
                      className="h-9 w-9 rounded-xl object-contain"
                    />
                    <h2
                      id="start-lesson-title"
                      className="ios-title text-[22px] font-bold text-[#1A1A2E]"
                    >
                      What are we teaching?
                    </h2>
                  </div>
                  <button
                    type="button"
                    disabled={starting}
                    onClick={() => setModalOpen(false)}
                    aria-label="Close popup"
                    className="ios-pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F5FF] text-[#6E6E73] transition-colors hover:bg-[#EEF0FF] hover:text-[#1A1A2E]"
                  >
                    <X className="h-4 w-4" strokeWidth={2.2} />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    startSession(topicInput)
                  }}
                  className="mt-6 grid gap-6"
                >
                  <div>
                    <label
                      htmlFor="popup-topic-input"
                      className="mb-2 block text-[13px] font-semibold text-[#1A1A2E]"
                    >
                      Topic
                    </label>
                    <input
                      id="popup-topic-input"
                      type="text"
                      autoFocus
                      maxLength={100}
                      value={topicInput}
                      disabled={starting}
                      onChange={(e) => setTopicInput(e.target.value)}
                      placeholder="e.g. Why JavaScript is weird"
                      className="w-full rounded-2xl border border-indigo-950/10 bg-[#F6F7FF] px-4 py-3 text-[15px] text-[#1A1A2E] placeholder:text-[#8E8EA0] focus:border-[#4F46E5]/50 focus:bg-white focus:outline-none"
                    />
                    <div className="mt-3 flex flex-wrap gap-2">
                      {starterTopics.map((item) => (
                        <button
                          key={item}
                          type="button"
                          disabled={starting}
                          onClick={() => setTopicInput(item)}
                          className="ios-pressable rounded-full border border-indigo-950/[0.08] bg-[#F6F7FF] px-3.5 py-1.5 text-[12px] font-medium text-[#1A1A2E] transition-colors hover:border-[#4F46E5]/40 hover:bg-[#EEF0FF]"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <fieldset className="grid gap-2.5">
                    <legend className="text-[13px] font-semibold text-[#1A1A2E]">
                      Bot attitude
                    </legend>

                    <LayoutGroup id="popup-difficulty">
                      <div className="grid grid-cols-3 gap-2">
                        {difficulties.map((option) => {
                          const selected = difficulty === option.id
                          return (
                            <button
                              key={option.id}
                              type="button"
                              aria-pressed={selected}
                              disabled={starting}
                              onClick={() => setDifficulty(option.id)}
                              className={`ios-pressable inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-[13px] font-semibold transition-colors ${
                                selected
                                  ? 'border-[#4F46E5] bg-[#EEF0FF] text-[#4F46E5]'
                                  : 'border-indigo-950/[0.08] bg-[#F6F7FF] text-[#6E6E73] hover:text-[#1A1A2E]'
                              }`}
                            >
                              <span
                                className={`h-2 w-2 rounded-full ${option.dot}`}
                              />
                              <span>{option.id}</span>
                            </button>
                          )
                        })}
                      </div>
                    </LayoutGroup>
                  </fieldset>

                  {error && (
                    <p
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] text-rose-600"
                      role="alert"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={starting || !topicInput.trim()}
                    className="indigo-btn ios-pressable mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <span>{starting ? 'Waking the bot...' : 'Summon the Bot'}</span>
                    {!starting && (
                      <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                    )}
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </AppHeader>
  )
}
