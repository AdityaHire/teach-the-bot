import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  SlidersHorizontal,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import { request } from '../lib/request.js'

const personaNames = {
  curious: 'Nosy Rookie',
  skeptic: 'Doubting Thomas',
  sleepy: 'Sleepy Intern',
}

const difficultyOptions = [
  { id: 'sleepy', label: 'Chill', dot: 'bg-[#10B981]' },
  { id: 'curious', label: 'Curious', dot: 'bg-[#3B82F6]' },
  { id: 'skeptic', label: 'Ruthless', dot: 'bg-[#7C3AED]' },
]

const starterTopics = ['React Hooks', 'SQL Joins', 'OAuth 2.0']

const settleSpring = { type: 'spring', bounce: 0, duration: 0.35 }
const sheetSpring = { type: 'spring', bounce: 0.16, duration: 0.38 }

export default function Chat() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const [topic, setTopic] = useState(state?.topic || '')
  const [persona, setPersona] = useState(state?.persona || 'curious')
  const [sessionId, setSessionId] = useState(state?.sessionId || '')
  const [topicDraft, setTopicDraft] = useState('')
  const [starting, setStarting] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [ending, setEnding] = useState(false)
  const [error, setError] = useState('')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [isAtBottom, setIsAtBottom] = useState(true)
  const isAtBottomRef = useRef(true)
  const scrollContainerRef = useRef(null)
  const endRef = useRef(null)

  function scrollToBottom(behaviorOverride) {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const behavior = behaviorOverride ?? (prefersReduced ? 'auto' : 'smooth')
    endRef.current?.scrollIntoView({ behavior, block: 'end' })
  }

  function handleStreamScroll() {
    const el = scrollContainerRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    const nearBottom = distanceFromBottom < 80
    isAtBottomRef.current = nearBottom
    setIsAtBottom(nearBottom)
  }

  useEffect(() => {
    if (messages.length === 0 && !loading) return
    if (!isAtBottomRef.current && !loading) return
    const frame = requestAnimationFrame(() => scrollToBottom())
    return () => cancelAnimationFrame(frame)
  }, [messages.length, loading])

  async function startLesson(rawTopic) {
    const cleanTopic = rawTopic.trim()
    if (!cleanTopic || starting) return

    setStarting(true)
    setError('')

    try {
      const data = await request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: cleanTopic, persona }),
      })
      if (typeof data?.session?._id !== 'string') {
        throw new Error('The server returned an invalid session.')
      }

      setTopic(cleanTopic)
      setSessionId(data.session._id)
      setMessages([])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not start a session. Please try again.',
      )
    } finally {
      setStarting(false)
    }
  }

  if (!topic || !sessionId) {
    return (
      <AppHeader>
        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-5 py-10 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={settleSpring}
            className="ios-card rounded-[28px] p-7 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/icon-book.png"
                  alt=""
                  className="h-9 w-9 rounded-xl object-contain"
                />
                <h1 className="ios-title text-[22px] font-bold text-[#1A1A2E]">
                  What are we teaching?
                </h1>
              </div>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="ios-pressable inline-flex items-center gap-1 rounded-full bg-[#F4F5FF] px-3 py-1.5 text-[13px] font-medium text-[#4F46E5]"
              >
                <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Home</span>
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                startLesson(topicDraft)
              }}
              className="mt-6 grid gap-6"
            >
              <div>
                <label
                  htmlFor="chat-topic-input"
                  className="mb-2 block text-[13px] font-semibold text-[#1A1A2E]"
                >
                  Topic
                </label>
                <input
                  id="chat-topic-input"
                  type="text"
                  autoFocus
                  maxLength={100}
                  value={topicDraft}
                  disabled={starting}
                  onChange={(e) => setTopicDraft(e.target.value)}
                  placeholder="e.g. Why JavaScript is weird"
                  className="w-full rounded-2xl border border-indigo-950/10 bg-[#F6F7FF] px-4 py-3 text-[15px] text-[#1A1A2E] placeholder:text-[#8E8EA0] focus:border-[#4F46E5]/50 focus:bg-white focus:outline-none"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {starterTopics.map((item) => (
                    <button
                      key={item}
                      type="button"
                      disabled={starting}
                      onClick={() => setTopicDraft(item)}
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
                <LayoutGroup id="chat-difficulty">
                  <div className="grid grid-cols-3 gap-2">
                    {difficultyOptions.map((option) => {
                      const selected = persona === option.id
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={selected}
                          disabled={starting}
                          onClick={() => setPersona(option.id)}
                          className={`ios-pressable inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-[13px] font-semibold transition-colors ${
                            selected
                              ? 'border-[#4F46E5] bg-[#EEF0FF] text-[#4F46E5]'
                              : 'border-indigo-950/[0.08] bg-[#F6F7FF] text-[#6E6E73] hover:text-[#1A1A2E]'
                          }`}
                        >
                          <span className={`h-2 w-2 rounded-full ${option.dot}`} />
                          <span>{option.label}</span>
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
                disabled={starting || !topicDraft.trim()}
                className="indigo-btn ios-pressable inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span>{starting ? 'Waking the bot...' : 'Summon the Bot'}</span>
                {!starting && (
                  <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                )}
              </button>
            </form>
          </motion.div>
        </main>
      </AppHeader>
    )
  }

  const turns = Math.floor(messages.length / 2)
  const wordsTaught = messages
    .filter((m) => m.role === 'user')
    .reduce(
      (sum, m) => sum + m.content.trim().split(/\s+/).filter(Boolean).length,
      0,
    )

  async function send(event) {
    event.preventDefault()
    const text = input.trim()
    if (!text || loading || ending) return

    setLoading(true)
    setError('')
    isAtBottomRef.current = true
    setIsAtBottom(true)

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
      await request('/api/chat/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })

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
    <AppHeader>
      <main className="grid h-full min-h-0 flex-1 grid-rows-[minmax(0,1fr)] overflow-hidden lg:grid-cols-[minmax(0,1fr)_19rem]">
        {/* Left / Main Teaching Dialogue */}
        <div className="relative flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
          {/* Frosted Header Bar */}
          <header className="ios-glass-bar z-20 flex shrink-0 items-center justify-between gap-3 border-b border-indigo-950/[0.06] px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/')}
                aria-label="Back to Home"
                className="ios-pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] text-[#4F46E5] transition-colors hover:bg-[#E0E7FF] lg:hidden"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-[16px] font-semibold tracking-tight text-[#1A1A2E]">
                  {topic}
                </h1>
                <p className="truncate text-[12px] text-[#6E6E73]">
                  {personaNames[persona] || 'Curious Beginner'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                aria-label="Lesson details"
                className="ios-pressable flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1A1A2E] ring-1 ring-indigo-950/[0.08]"
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={2} />
              </button>
              <button
                className="indigo-btn ios-pressable rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-white disabled:opacity-35"
                type="button"
                disabled={loading || ending || messages.length === 0}
                onClick={endSession}
              >
                {ending ? 'Scoring...' : 'Done'}
              </button>
            </div>
          </header>

          {/* Messages Stream */}
          <div
            ref={scrollContainerRef}
            onScroll={handleStreamScroll}
            className="no-scrollbar min-h-0 flex-1 overflow-y-auto scroll-smooth"
          >
            <section
              className="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-3.5 px-4 py-6 sm:px-6"
              aria-label="Lesson dialogue"
              aria-live="polite"
            >
              {messages.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={settleSpring}
                  className="ios-card relative my-auto overflow-hidden rounded-[28px] p-7 text-center sm:p-9"
                >
                  <img
                    src="/assets/bot-laptop.png"
                    alt=""
                    className="mx-auto mb-3 h-24 w-24 object-contain drop-shadow-[0_10px_20px_rgba(79,70,229,0.16)]"
                  />
                  <h2 className="ios-title text-[24px] font-bold text-[#1A1A2E]">
                    School me on <span className="text-[#4F46E5]">{topic}</span>
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-[#6E6E73]">
                    Break it down like I’m five. Your{' '}
                    {personaNames[persona] || 'student'} won’t lecture—just hit
                    you with sneaky follow-ups.
                  </p>

                  <div className="mx-auto mt-6 flex max-w-md items-center gap-3.5 rounded-2xl border border-indigo-950/[0.06] bg-[#F6F7FF] p-4 text-left">
                    <img
                      src="/assets/icon-bulb.png"
                      alt=""
                      className="h-10 w-10 shrink-0 rounded-xl object-contain"
                    />
                    <div>
                      <p className="text-[13px] font-semibold text-[#1A1A2E]">
                        Pro tip: ditch the jargon
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#6E6E73]">
                        If you can’t explain it simply, the bot will notice.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              <AnimatePresence initial={false}>
                {messages.map((message, index) => {
                  const isUser = message.role === 'user'
                  return (
                    <motion.article
                      key={`${message.role}-${index}`}
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={settleSpring}
                      className={`flex flex-col ${
                        isUser ? 'items-end' : 'items-start'
                      }`}
                    >
                      <span className="mb-1 px-1.5 text-[11px] font-medium text-[#6E6E73]">
                        {isUser
                          ? 'You'
                          : personaNames[persona] || 'Student'}
                      </span>
                      <div
                        className={`max-w-[85%] rounded-[20px] px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap sm:max-w-[78%] ${
                          isUser
                            ? 'indigo-btn rounded-br-[6px] text-white'
                            : 'rounded-bl-[6px] bg-white text-[#1A1A2E] shadow-[0_2px_8px_rgba(30,30,56,0.05)] ring-1 ring-indigo-950/[0.06]'
                        }`}
                      >
                        {message.content}
                      </div>
                    </motion.article>
                  )
                })}
              </AnimatePresence>

              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={settleSpring}
                  className="flex items-start"
                >
                  <div className="flex items-center gap-1.5 rounded-[20px] rounded-bl-[6px] bg-white px-4 py-3 shadow-[0_2px_8px_rgba(30,30,56,0.05)] ring-1 ring-indigo-950/[0.06]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4F46E5]" />
                    <span
                      className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4F46E5]"
                      style={{ animationDelay: '150ms' }}
                    />
                    <span
                      className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4F46E5]"
                      style={{ animationDelay: '300ms' }}
                    />
                  </div>
                </motion.div>
              )}
              <div ref={endRef} className="h-2 shrink-0" />
            </section>
          </div>

          {/* Floating Scroll-to-Bottom Pill */}
          <AnimatePresence>
            {!isAtBottom && messages.length > 0 && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 8, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.92 }}
                transition={settleSpring}
                onClick={() => {
                  isAtBottomRef.current = true
                  setIsAtBottom(true)
                  scrollToBottom()
                }}
                aria-label="Scroll to latest message"
                className="ios-glass-pill ios-pressable absolute right-5 bottom-20 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-indigo-950/10 text-[#4F46E5] sm:right-8"
              >
                <ArrowDown className="h-4 w-4" strokeWidth={2.2} />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Frosted Composer Dock */}
          <div className="ios-glass-bar z-20 shrink-0 border-t border-indigo-950/[0.06] px-4 py-3 sm:px-6">
            <div className="mx-auto w-full max-w-2xl">
              {error && (
                <p
                  className="mb-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-[13px] text-rose-600"
                  role="alert"
                >
                  {error}
                </p>
              )}
              <form
                className="flex items-center gap-2 rounded-full bg-white py-1.5 pr-1.5 pl-4 shadow-[0_2px_10px_rgba(30,30,56,0.05)] ring-1 ring-indigo-950/10 transition-shadow focus-within:ring-[#4F46E5]/45"
                onSubmit={send}
              >
                <label className="sr-only" htmlFor="chat-message">
                  Your explanation
                </label>
                <input
                  id="chat-message"
                  className="min-w-0 flex-1 bg-transparent py-1 text-[15px] text-[#1A1A2E] placeholder:text-[#8E8EA0] focus:outline-none sm:text-[16px]"
                  type="text"
                  value={input}
                  maxLength={4000}
                  placeholder={`Drop your wisdom on ${topic}...`}
                  disabled={loading || ending}
                  onChange={(event) => setInput(event.target.value)}
                />
                <button
                  className="indigo-btn ios-pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-30"
                  type="submit"
                  aria-label="Send explanation"
                  disabled={loading || ending || !input.trim()}
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Desktop Diagnostic Rail */}
        <aside
          className="hidden flex-col justify-between border-l border-indigo-950/[0.06] bg-white/60 p-5 backdrop-blur-md lg:flex"
          aria-label="Lesson telemetry"
        >
          <div className="grid gap-3">
            <div className="ios-card flex items-center gap-3 rounded-2xl p-4">
              <img
                src="/assets/bot-reading.png"
                alt=""
                className="h-12 w-12 shrink-0 object-contain"
              />
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-[#6E6E73] uppercase">
                  Student
                </p>
                <p className="mt-0.5 text-[14px] font-semibold text-[#1A1A2E]">
                  {personaNames[persona] || 'Curious Beginner'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="ios-card rounded-2xl p-4">
                <p className="text-[11px] font-semibold tracking-wide text-[#6E6E73] uppercase">
                  Words
                </p>
                <p className="mt-1 text-[24px] font-bold tracking-tight text-[#4F46E5] tabular-nums">
                  {wordsTaught}
                </p>
              </div>
              <div className="ios-card rounded-2xl p-4">
                <p className="text-[11px] font-semibold tracking-wide text-[#6E6E73] uppercase">
                  Turns
                </p>
                <p className="mt-1 text-[24px] font-bold tracking-tight text-[#1A1A2E] tabular-nums">
                  {turns}
                </p>
              </div>
            </div>

            <div className="ios-card rounded-2xl p-4">
              <p className="text-[11px] font-semibold tracking-wide text-[#6E6E73] uppercase">
                Verdict
              </p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#6E6E73]">
                {turns === 0
                  ? 'Say something smart first to unlock your score.'
                  : 'Ready to grade your brainpower and roast any gaps.'}
              </p>
            </div>
          </div>

          <div className="grid gap-2.5 pt-4">
            <button
              className="indigo-btn ios-pressable w-full rounded-full px-4 py-2.5 text-[14px] font-semibold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-35"
              type="button"
              disabled={loading || ending || messages.length === 0}
              onClick={endSession}
            >
              {ending ? 'Judging you...' : 'Grade me'}
            </button>
            <button
              className="ios-pressable w-full rounded-full border border-indigo-950/10 bg-white px-4 py-2.5 text-[14px] font-medium text-[#1A1A2E] transition-colors hover:bg-[#F4F5FF]"
              type="button"
              onClick={() => {
                setTopic('')
                setSessionId('')
                setMessages([])
              }}
            >
              Switch topic
            </button>
          </div>
        </aside>

        {/* Mobile Interruptible Gesture Bottom Sheet */}
        <AnimatePresence>
          {sheetOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSheetOpen(false)}
                className="fixed inset-0 z-40 bg-[#1B1C36]/30 backdrop-blur-[2px] lg:hidden"
              />
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={sheetSpring}
                drag="y"
                dragConstraints={{ top: 0 }}
                dragElastic={{ top: 0.08, bottom: 0.35 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > 90 || info.velocity.y > 420) {
                    setSheetOpen(false)
                  }
                }}
                className="fixed inset-x-0 bottom-0 z-50 rounded-t-[28px] bg-[#F4F5FF] px-5 pt-3 pb-8 shadow-[0_-8px_32px_rgba(30,30,56,0.16)] lg:hidden"
                role="dialog"
                aria-label="Lesson details"
              >
                <div className="mx-auto mb-5 h-1.5 w-10 rounded-full bg-indigo-950/15" />
                <div className="grid grid-cols-2 gap-3">
                  <div className="ios-card rounded-2xl p-4">
                    <p className="text-[11px] font-semibold tracking-wide text-[#6E6E73] uppercase">
                      Words taught
                    </p>
                    <p className="mt-1 text-[24px] font-bold text-[#4F46E5] tabular-nums">
                      {wordsTaught}
                    </p>
                  </div>
                  <div className="ios-card rounded-2xl p-4">
                    <p className="text-[11px] font-semibold tracking-wide text-[#6E6E73] uppercase">
                      Inquiry turns
                    </p>
                    <p className="mt-1 text-[24px] font-bold text-[#1A1A2E] tabular-nums">
                      {turns}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-2.5">
                  <button
                    className="indigo-btn ios-pressable w-full rounded-full px-4 py-3 text-[15px] font-semibold text-white disabled:opacity-35"
                    type="button"
                    disabled={loading || ending || messages.length === 0}
                    onClick={() => {
                      setSheetOpen(false)
                      endSession()
                    }}
                  >
                    {ending ? 'Scoring lesson...' : 'End & score'}
                  </button>
                  <button
                    className="ios-pressable w-full rounded-full border border-indigo-950/10 bg-white px-4 py-3 text-[15px] font-medium text-[#1A1A2E]"
                    type="button"
                    onClick={() => {
                      setSheetOpen(false)
                      setTopic('')
                      setSessionId('')
                      setMessages([])
                    }}
                  >
                    Change subject
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </main>
    </AppHeader>
  )
}
