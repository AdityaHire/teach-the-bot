import { MotionConfig } from 'framer-motion'
import { Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import Chat from './pages/Chat.jsx'
import History from './pages/History.jsx'
import Login from './pages/Login.jsx'
import Privacy from './pages/Privacy.jsx'
import Result from './pages/Result.jsx'
import Signup from './pages/Signup.jsx'
import Terms from './pages/Terms.jsx'
import TopicPicker from './pages/TopicPicker.jsx'

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <div className="min-h-screen w-full bg-[#F4F5FF] text-[#1A1A2E]">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<TopicPicker />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/result/:id" element={<Result />} />
              <Route path="/history" element={<History />} />
            </Route>
          </Routes>
        </div>
      </AuthProvider>
    </MotionConfig>
  )
}

export default App
