import { Route, Routes } from 'react-router-dom'
import Chat from './pages/Chat.jsx'
import TopicPicker from './pages/TopicPicker.jsx'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<TopicPicker />} />
      <Route path="/chat" element={<Chat />} />
    </Routes>
  )
}

export default App
