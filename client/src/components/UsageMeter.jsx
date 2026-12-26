import useFetch from '../hooks/useFetch'

export default function UsageMeter() {
  const { data } = useFetch('/api/usage')
  if (!data) return null
  return (
    <label className="usage-meter">
      {data.used} / {data.budget} tokens today
      <progress value={data.used} max={data.budget} />
    </label>
  )
}
