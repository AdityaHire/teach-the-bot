const topics = ['Middleware', 'REST APIs', 'JWT', 'MongoDB']

export default function TopicPicker() {
  return (
    <main>
      <h1>Pick a topic</h1>
      {topics.map((topic) => (
        <button key={topic} type="button">
          {topic}
        </button>
      ))}
    </main>
  )
}
