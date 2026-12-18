import { Route, Routes } from 'react-router-dom'
import TopicPicker from './pages/TopicPicker.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<TopicPicker />} />
    </Routes>
  )
}

export default App
