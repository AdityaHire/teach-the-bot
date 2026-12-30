import { motion } from 'framer-motion'
import useFetch from '../hooks/useFetch.js'

export default function TopicProgress() {
  const { data, loading, error } = useFetch('/api/stats')

  if (loading) {
    return (
      <section className="ios-card h-72 animate-pulse rounded-[24px] p-5" />
    )
  }
  if (error) {
    return (
      <section
        className="rounded-[24px] border border-rose-200 bg-rose-50 p-5 text-sm text-rose-600"
        role="alert"
      >
        {error}
      </section>
    )
  }
  if (!Array.isArray(data)) {
    return (
      <section
        className="rounded-[24px] border border-rose-200 bg-rose-50 p-5 text-sm text-rose-600"
        role="alert"
      >
        The server returned invalid topic progress.
      </section>
    )
  }

  const validScores = data
    .map((t) =>
      typeof t.average === 'number' && Number.isFinite(t.average)
        ? t.average
        : null,
    )
    .filter((v) => v !== null)

  const overallPct =
    validScores.length > 0
      ? Math.round(
          (validScores.reduce((sum, v) => sum + v, 0) /
            validScores.length /
            10) *
            100,
        )
      : 0

  const radius = 52
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (overallPct / 100) * circumference

  return (
    <section
      className="ios-card no-scrollbar flex max-h-full flex-col overflow-y-auto rounded-[24px] p-5 sm:p-6"
      aria-labelledby="topic-progress-title"
    >
      <h2
        id="topic-progress-title"
        className="mb-4 text-[16px] font-semibold tracking-tight text-[#1A1A2E]"
      >
        Big brain stats
      </h2>

      {data.length === 0 ? (
        <p className="py-6 text-center text-[13px] text-[#6E6E73]">
          Nothing scored yet. Go teach something!
        </p>
      ) : (
        <div className="grid gap-5">
          {/* Circular Mastery Ring */}
          <div className="flex flex-col items-center rounded-2xl bg-[#F6F7FF] p-5 text-center">
            <div className="relative flex h-32 w-32 items-center justify-center">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="10"
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ type: 'spring', bounce: 0, duration: 0.7 }}
                />
              </svg>
              <span className="absolute text-[26px] font-bold tracking-tight text-[#1A1A2E] tabular-nums">
                {overallPct}%
              </span>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[15px] font-semibold text-[#1A1A2E]">
              {overallPct >= 70 && (
                <img
                  src="/assets/medal.png"
                  alt=""
                  className="h-5 w-5 object-contain"
                />
              )}
              <span>
                {overallPct >= 70
                  ? 'Certified genius!'
                  : overallPct >= 40
                    ? 'Getting dangerous!'
                    : 'Warming up the neurons!'}
              </span>
            </p>
            <p className="mt-0.5 text-[12px] text-[#6E6E73]">
              Keep flexing that brain muscle.
            </p>
          </div>

          {/* Topic Breakdown Bars */}
          <ul className="grid gap-3.5">
            {data.map((topic) => {
              const average =
                typeof topic.average === 'number' &&
                Number.isFinite(topic.average)
                  ? topic.average
                  : null
              const pct =
                average === null ? 0 : Math.min(100, (average / 10) * 100)

              return (
                <li className="grid gap-1.5" key={topic._id}>
                  <div className="flex items-center justify-between gap-2 text-[13px] tabular-nums">
                    <span className="truncate font-medium text-[#1A1A2E]">
                      {topic._id}
                    </span>
                    <span className="shrink-0 font-semibold text-[#4F46E5]">
                      {average === null ? '-' : average.toFixed(1)} / 10
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EEF0FF]">
                    <motion.div
                      className="h-full rounded-full bg-[#4F46E5]"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
