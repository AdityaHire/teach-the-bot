import { motion } from 'framer-motion'
import useFetch from '../hooks/useFetch'

export default function UsageMeter() {
  const { data } = useFetch('/api/usage')
  if (!data) return null
  const pct =
    data.budget > 0 ? Math.min(100, (data.used / data.budget) * 100) : 0
  const isHigh = pct >= 85

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
      <div className="mb-2 flex items-center justify-between text-[12px] tabular-nums">
        <span className="font-medium text-white/60">Brain fuel</span>
        <span className="font-semibold text-white">
          {data.used}{' '}
          <span className="font-normal text-white/45">/ {data.budget}</span>
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <motion.div
          className={`h-full rounded-full ${
            isHigh
              ? 'bg-amber-400'
              : 'bg-gradient-to-r from-[#818CF8] to-[#6366F1]'
          }`}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', bounce: 0, duration: 0.45 }}
        />
      </div>
    </div>
  )
}
