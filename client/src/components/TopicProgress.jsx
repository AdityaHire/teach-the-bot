import useFetch from '../hooks/useFetch.js'

export default function TopicProgress() {
  const { data, loading, error } = useFetch('/api/stats')

  if (loading) {
    return (
      <section className="h-44 animate-pulse rounded-xl border border-zinc-200 bg-[#fbfbfa] p-5" />
    )
  }
  if (error) {
    return (
      <section
        className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        role="alert"
      >
        {error}
      </section>
    )
  }
  if (!Array.isArray(data)) {
    return (
      <section
        className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        role="alert"
      >
        The server returned invalid topic progress.
      </section>
    )
  }

  return (
    <section
      className="rounded-xl border border-zinc-200 bg-[#fbfbfa] p-5"
      aria-labelledby="topic-progress-title"
    >
      <h2
        id="topic-progress-title"
        className="mb-4 text-base font-semibold text-zinc-950"
      >
        Topic progress
      </h2>
      {data.length === 0 ? (
        <p className="text-sm text-zinc-500">No scored sessions yet.</p>
      ) : (
        <ul className="grid gap-4">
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
                <div className="flex items-center justify-between gap-2 text-sm tabular-nums">
                  <span className="truncate font-medium text-zinc-900">
                    {topic._id}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-zinc-500">
                    {average === null ? '-' : average.toFixed(1)} / 10
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-sm bg-zinc-200">
                  <div
                    className="h-full rounded-sm bg-zinc-900 transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
