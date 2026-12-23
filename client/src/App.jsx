import { Route, Routes } from 'react-router-dom'
import Chat from './pages/Chat.jsx'
import TopicPicker from './pages/TopicPicker.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import History from './pages/History.jsx'
import Result from './pages/Result.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<TopicPicker />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/result/:id" element={<Result />} />
          <Route path="/history" element={<History />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export default App
