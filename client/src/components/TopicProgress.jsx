import useFetch from '../hooks/useFetch.js'

export default function TopicProgress() {
  const { data, loading, error } = useFetch('/api/stats')

  if (loading) {
    return <p className="loading-message">Loading topic progress...</p>
  }
  if (error) {
    return (
      <p className="error-message" role="alert">
        {error}
      </p>
    )
  }
  if (!Array.isArray(data)) {
    return (
      <p className="error-message" role="alert">
        The server returned invalid topic progress.
      </p>
    )
  }

  return (
    <section className="topic-progress" aria-labelledby="topic-progress-title">
      <h2 id="topic-progress-title">Topic progress</h2>
      {data.length === 0 ? (
        <p className="empty-state">No scored sessions yet.</p>
      ) : (
        <ul className="topic-progress-list">
          {data.map((topic) => {
            const average =
              typeof topic.average === 'number' &&
              Number.isFinite(topic.average)
                ? topic.average
                : null

            return (
              <li className="topic-progress-row" key={topic._id}>
                <div className="topic-progress-label">
                  <span>{topic._id}</span>
                  <span>
                    {average === null ? '-' : average.toFixed(1)} / 10
                  </span>
                </div>
                <progress
                  aria-label={`${topic._id} average score`}
                  value={average ?? 0}
                  max="10"
                />
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
