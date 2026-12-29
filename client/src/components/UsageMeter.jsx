import useFetch from '../hooks/useFetch'

export default function UsageMeter() {
  const { data } = useFetch('/api/usage')
  if (!data) return null
  const pct =
    data.budget > 0 ? Math.min(100, (data.used / data.budget) * 100) : 0

  return (
    <div className="rounded-lg border border-zinc-200 bg-[#fbfbfa] p-3">
      <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-zinc-500 tabular-nums">
        <span>Tokens today</span>
        <span className="font-medium text-zinc-900">
          {data.used} / {data.budget}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-sm bg-zinc-200">
        <div
          className="h-full rounded-sm bg-zinc-900 transition-all duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
