import { createContext, useContext, useEffect, useState } from 'react'
import { apiUrl } from '../lib/api.js'

const AuthContext = createContext(null)

function getErrorMessage(data) {
  const rawDetails = data?.details?.fieldErrors ?? data?.details
  const entries = Array.isArray(rawDetails)
    ? rawDetails
    : typeof rawDetails === 'string'
      ? [rawDetails]
      : rawDetails && typeof rawDetails === 'object'
        ? Object.values(rawDetails).flat()
        : []
  const details = entries
    .map((entry) =>
      typeof entry === 'string'
        ? entry
        : entry && typeof entry.message === 'string'
          ? entry.message
          : '',
    )
    .filter(Boolean)
    .join(', ')

  return (
    details ||
    (typeof data?.error === 'string' && data.error) ||
    (typeof data?.message === 'string' && data.message) ||
    'Request failed'
  )
}

async function request(path, method = 'GET', body) {
  const response = await fetch(apiUrl(`/api/auth/${path}`), {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(getErrorMessage(data))
  }

  return data
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    request('me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function login(form) {
    await request('login', 'POST', form)
    const data = await request('me')
    setUser(data.user)
  }

  async function signup(form) {
    await request('signup', 'POST', form)
    await login(form)
  }

  async function logout() {
    await request('logout', 'POST')
    setUser(null)
  }

  const value = { user, loading, login, signup, logout }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
